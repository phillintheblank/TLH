// ---------- case: robot-assisted total laparoscopic hysterectomy, and the robotic instruments ----------
// The same operation as the laparoscopic case, step for step, with the instruments of a surgical robot in place of
// the straight ones: 8 mm shafts, each ending in a wrist. The trainee does not work the wrist. The tip goes where the
// mouse or the hand puts it, as in every case, and the wrist turns the end of the instrument by itself to suit what
// the step in hand asks of it and the side its port is on: toward the step's next target as the tip comes up to it,
// and at the target across a pedicle, along a line of bites, down onto the cup's rim, square to the cuff for a
// stitch, or along the pull on what it holds. Everything the rules see is as before: the tip, and the straight line to
// it from the port. Nothing here carries a maker's name or mark.
const RM = {
  steel: new THREE.MeshStandardMaterial({ color: 0x8f9ba6, metalness: 0.9, roughness: 0.42, envMap: ENV, envMapIntensity: 1.2, side: THREE.DoubleSide }), // the brushed steel of a wrist
  gun: new THREE.MeshStandardMaterial({ color: 0x7d868f, metalness: 0.8, roughness: 0.4, envMap: ENV, envMapIntensity: 1.1 }), // the vessel sealer's housing: darker than its wrist, and still plainly metal from above
  slate: new THREE.MeshStandardMaterial({ color: 0x48525f, metalness: 0.15, roughness: 0.5, envMap: ENV, envMapIntensity: 0.5 }), // the coating of its jaws
  core: new THREE.MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.5, roughness: 0.6, envMap: ENV, envMapIntensity: 0.3 }), // what shows of the inside of a jointed wrist
  cover: new THREE.MeshStandardMaterial({ color: 0x5b6167, roughness: 0.72, envMap: ENV, envMapIntensity: 0.3 }) // the sleeve over the scissors' wrist: a mid grey under the scope's light
};
const rbPin = (ax, r, len, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 18), mat); if (ax === 'x') m.rotation.z = Math.PI / 2; m.position.set(x, y, z); return m; }; // a pin, a pulley or a round cheek: a short cylinder along x or y
const rbBall = (r, z, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat); m.position.z = z; return m; };

// ---------- wrists ----------
// A cable wrist, as the forceps, the scissors and the needle driver have: the jaws swing on one pin, b from their tip,
// and the short link that carries that pin pitches on a second, across the first and A behind it, in the forked end
// of the shaft. sleeve: the scissors' tip cover, one smooth sleeve over all of it, in place of the bare steel.
// w is what the wrist's own arithmetic needs (robSolve, robRoom, robPose): lim, how far a joint turns; ease, how far
// one is turned for ordinary work, well inside that; reach, from the tip back to where the shaft begins.
function cableWrist(o, b, sleeve) {
  const g = o.g, A = 0.9, link = new THREE.Group(), sh = new THREE.Group(), st = RM.steel;
  link.position.z = b; sh.position.z = A; g.add(link); link.add(sh);
  if (sleeve) {
    g.add(zCyl(0.2, 0.3, 0.45, b - 0.45, RM.cover, 20), rbBall(0.3, b, RM.cover));
    link.add(zCyl(0.3, 0.41, A, 0, RM.cover, 20), rbBall(0.415, A, RM.cover));
    sh.add(zCyl(0.415, 0.415, 2.3, 0, RM.cover, 24), zCyl(0.4, 0.4, 40, 2.3, IM.shaft, 24));
  } else {
    g.add(rbPin('x', 0.28, 0.44, 0, 0, b, st), rbPin('x', 0.08, 0.66, 0, 0, b, IM.dark)); // the jaws' pulleys, on their pin
    for (const sx of [1, -1]) link.add(zBox(0.08, 0.48, 0.62, -0.02, st, sx * 0.27), rbPin('x', 0.24, 0.08, sx * 0.27, 0, 0, st)); // the fork that holds that pin
    link.add(zBox(0.46, 0.4, 0.42, 0.34, st), rbPin('y', 0.24, 0.38, 0, 0, A, st)); // the link, and the knuckle it pitches on
    for (const sy of [1, -1]) sh.add(zBox(0.48, 0.08, 0.62, -0.02, st, 0, sy * 0.24), rbPin('y', 0.24, 0.08, 0, sy * 0.24, 0, st)); // the shaft's fork
    sh.add(rbPin('y', 0.07, 0.6, 0, 0, 0, IM.dark), zCyl(0.4, 0.4, 0.55, 0.42, st, 24), zCyl(0.4, 0.4, 40, 0.97, IM.shaft, 24));
  }
  o.w = { b, a: A, link, sh, lim: 80 * DEG, ease: 55 * DEG, reach: b + A + 0.45 };
}
// A jointed wrist, as the vessel sealer has: short steel links end to end from the housing to the shaft, each rolling on
// the last about a hinge, and the hinges set across one another in turn (the first and third about x, the second and
// fourth about y), so that each pair shares a bend one way. Where two links meet their ends are rounded to roll on each
// other: looked at along the hinge the gap between them is an hourglass, and from the side an eye, with the dark of
// the wrist's inside showing in it. E: from hinge to hinge; G: how far a link's end falls away from its hinge line; A, Z:
// the steel back of the housing before the first hinge, and the shaft's steel end after the last.
const JW = { E: 0.32, G: 0.13, N: 4, A: 0.22, Z: 0.36 };
// a link from z0 to z1. a0, a1: the hinge that its end at z0, and at z1, rolls about (0: x, 1: y; none: a square end)
const wristLink = (z0, a0, z1, a1) => new THREE.Mesh(paramSurface(28, 1, (u, v, p) => {
  const c = Math.cos(u * TAU), sn = Math.sin(u * TAU), e = v ? a1 : a0;
  p.set(0.4 * c, 0.4 * sn, (v ? z1 : z0) + (v ? -1 : 1) * (e == null ? 0 : JW.G * (e ? c * c : sn * sn)));
}, { closedU: true }), RM.steel);
function jointedWrist(o, b) { // b: from the tip to the first hinge
  const J = []; let par = o.g;
  o.g.add(wristLink(b - JW.A, null, b, 0), zCyl(0.33, 0.33, JW.A, b - JW.A, RM.core, 16)); // the steel back of the housing
  for (let i = 0; i < JW.N; i++) {
    const j = new THREE.Group(), last = i === JW.N - 1; j.position.z = i ? JW.E : b; par.add(j); J.push(j); par = j;
    j.add(rbBall(0.33, 0, RM.core), zCyl(0.33, 0.33, last ? JW.Z : JW.E, 0, RM.core, 16)); // the inside of the wrist
    if (last) j.add(wristLink(0, i % 2, JW.Z, null), zCyl(0.4, 0.4, 40, JW.Z, IM.shaft, 24)); // the shaft's steel end, and the shaft
    else j.add(wristLink(0, i % 2, JW.E, (i + 1) % 2));
  }
  o.w = { b, joints: J, lim: 60 * DEG, ease: 45 * DEG, reach: b + (JW.N - 1) * JW.E + JW.Z };
}
// Where the shaft leaves that wrist (out) and which way it runs back from there (dir), as the jaws see it, with the
// hinges about x turned a between them and those about y turned b.
const _wx = new V3(1, 0, 0), _wy = new V3(0, 1, 0), _wr = new V3();
function wristRun(w, a, b, out, dir) {
  const ha = a / 2, hb = b / 2, E = JW.E;
  out.set(0, 0, w.b).add(_wr.set(0, 0, E).applyAxisAngle(_wx, ha)).add(_wr.set(0, 0, E).applyAxisAngle(_wy, hb).applyAxisAngle(_wx, ha)).add(_wr.set(0, 0, E).applyAxisAngle(_wx, ha).applyAxisAngle(_wy, hb).applyAxisAngle(_wx, ha));
  dir.set(0, 0, 1).applyAxisAngle(_wy, hb).applyAxisAngle(_wx, ha).applyAxisAngle(_wy, hb).applyAxisAngle(_wx, ha);
}

// ---------- the instruments ----------
// A jaw of the vessel sealer: slim, carried to one side in a curve, and narrowing to a rounded nose. L: its length; R, H:
// its half-width and its height at the hinge; BEND: how far its tip lies to the side; NOSE: its width at the nose, as
// a share of that at the hinge.
const SJ = { L: 2.0, R: 0.235, H: 0.2, BEND: 0.26, NOSE: 0.42 };
// The point at angle a round that jaw's section (sg: 1 the upper jaw, -1 the lower), v of the way from hinge to tip.
// k: on the jaw's surface (1), or that much nearer its middle or prouder of it.
function sealJawPt(sg, a, v, k, p) {
  const d = (1 - v) * SJ.L, n = d < SJ.R ? Math.sqrt(1 - Math.pow(1 - d / SJ.R, 2)) : 1, sn = Math.sin(a);
  return p.set(SJ.R * lerp(1, SJ.NOSE, v) * n * k * Math.cos(a) - SJ.BEND * v * v, sg * (sn > 0 ? SJ.H * lerp(1, 0.62, v) * Math.pow(n, 0.45) * k * Math.pow(sn, 0.75) : 0.012 * sn), -v * SJ.L);
}
// A jaw of the forceps: long, flat and slim, round at the nose, with a window down most of its length and fine ridges
// across the face that grips. Its outline and its window are marked off every half millimetre, and every other mark
// along the gripping face is a ridge.
function cadiereJaw() {
  const out = [], win = [], D = 0.05, half = y => 0.2 * (1 - 0.15 * sstep(0.4, 1.8, y));
  for (let y = -0.2; y < 1.801; y += D) out.push(new THREE.Vector2(half(y), y));
  for (let i = 1; i < 12; i++) out.push(new THREE.Vector2(0.17 * Math.cos((i / 12) * Math.PI), 1.83 + 0.17 * Math.sin((i / 12) * Math.PI)));
  for (let y = 1.8; y > -0.201; y -= D) out.push(new THREE.Vector2(-half(y), y));
  for (let y = 0.65; y < 1.651; y += D) win.push(new THREE.Vector2(0.07, y));
  for (let i = 1; i < 6; i++) win.push(new THREE.Vector2(0.07 * Math.cos((i / 6) * Math.PI), 1.65 + 0.07 * Math.sin((i / 6) * Math.PI)));
  for (let y = 1.65; y > 0.649; y -= D) win.push(new THREE.Vector2(-0.07, y));
  for (let i = 1; i < 6; i++) win.push(new THREE.Vector2(-0.07 * Math.cos((i / 6) * Math.PI), 0.65 - 0.07 * Math.sin((i / 6) * Math.PI)));
  const s = new THREE.Shape(out); s.holes.push(new THREE.Path(win));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); // now along -z from its hinge, and 1 mm thick in y
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const q = -p.getZ(i); if (p.getY(i) < 0.01 && q > 0.3 && q < 1.82 && Math.round(q / D) % 2) p.setY(i, -0.022); }
  geo.computeVertexNormals(); return geo;
}
// A blade of the scissors: a thin plate, its cutting edge straight and its back curving down to the point, bent to one
// side along its length as curved scissors are. The two lie face to face and pass each other as they close.
const SB = { L: 1.3, BEND: 0.2, GAP: 0.026 };
function scissorBlade(sg) {
  const pts = [new THREE.Vector2(-0.25, -0.06)], N = 10;
  for (let i = 0; i <= N; i++) pts.push(new THREE.Vector2((i / N) * SB.L, lerp(-0.05, 0, i / N)));
  for (let i = N - 1; i >= 0; i--) pts.push(new THREE.Vector2((i / N) * SB.L, 0.27 * Math.pow(1 - Math.pow(i / N, 2), 0.8)));
  pts.push(new THREE.Vector2(-0.25, 0.27));
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.045, bevelEnabled: false }); geo.translate(0, 0, -0.0225); geo.rotateY(Math.PI / 2); // now along -z from its pivot, thin in x
  if (sg < 0) geo.rotateZ(Math.PI);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const q = clamp(-p.getZ(i) / SB.L, 0, 1); p.setX(i, p.getX(i) + sg * SB.GAP - SB.BEND * q * q); }
  geo.computeVertexNormals(); return geo;
}
// The robot's own of an instrument: built as buildInst builds the straight ones, with its closed tip at the origin and
// its length running back along +z, and with a wrist (w) and a way of holding itself (pose).
function robInst(type) {
  const g = new THREE.Group(), o = { g, jaws: [], needle: null, swage: null, pose: robPose };
  const jaw = (len, sg, ...parts) => { const piv = new THREE.Group(); piv.position.z = len; piv.userData.sg = sg; piv.add(...parts); g.add(piv); o.jaws.push(piv); return piv; };
  if (type === 'grasper') { // Cadiere forceps: both jaws open, 30 degrees between them
    const geo = cadiereJaw();
    for (const sg of [1, -1]) { const m = new THREE.Mesh(geo, IM.steel); m.position.y = sg * 0.024; if (sg < 0) m.rotation.z = Math.PI; jaw(2.0, sg, m); }
    cableWrist(o, 2.0); o.gape = [0.262, 0.262];
  } else if (type === 'bipolar') { // the curved vessel sealer: the lower jaw is fixed and the upper opens, 40 degrees
    const L = SJ.L, _p = new V3();
    for (const sg of [1, -1]) {
      const piv = jaw(L, sg, new THREE.Mesh(paramSurface(20, 36, (u, v, p) => sealJawPt(sg, u * TAU, 1 - Math.pow(1 - v, 1.6), 1, p), { closedU: true, flip: sg > 0 }), RM.slate),
        new THREE.Mesh(paramSurface(4, 30, (u, v, p) => { const q = 0.05 + 0.87 * v, w = sealJawPt(sg, 0, q, 0.72, p).x + SJ.BEND * q * q; p.set(lerp(-w, w, u) - SJ.BEND * q * q, -sg * 0.016, -q * L); }, {}), IM.plate)); // the coated body, and the bare sealing plate on the face that meets the other jaw
      if (sg > 0) { // the upper jaw's marks: a pale band across its back near the tip, and a dot behind that
        piv.add(new THREE.Mesh(paramSurface(12, 1, (u, v, p) => sealJawPt(1, u * Math.PI, lerp(0.86, 0.895, v), 1.04, p), { flip: true }), IM.ceramic));
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), IM.ceramic); dot.position.copy(sealJawPt(1, Math.PI / 2, 0.72, 0.98, _p)); piv.add(dot);
      }
    }
    const body = zCyl(0.4, 0.4, 1.3, L + 0.15, RM.gun, 28); body.scale.z = 0.86; g.add(body); // the housing, a little flattened; scale.z because zCyl lays its cylinder over
    for (const sx of [1, -1]) g.add(rbPin('x', 0.26, 0.12, sx * 0.3, 0, L, RM.gun), zBox(0.12, 0.46, 0.3, L, RM.gun, sx * 0.3), zBox(0.03, 0.07, 0.75, L + 0.42, IM.dark, sx * 0.39)); // the round cheeks the jaws hinge between, and the slot along each side
    g.add(rbPin('x', 0.1, 0.76, 0, 0, L, IM.steel), zBox(0.36, 0.06, 1.05, L + 0.3, IM.dark, 0, 0.325)); // the hinge pin, and the black cover along the top
    jointedWrist(o, L + 1.45 + JW.A);
    g.position.x = SJ.BEND; // the jaws' tip, which the curve carries off the axis, is where the hand's tip is
    o.gape = [0.7, 0]; o.fire = 0.06;
  } else if (type === 'hook') { // monopolar curved scissors under their tip cover. With the energy on the blades stay open: one of them is the electrode.
    for (const sg of [1, -1]) jaw(SB.L, sg, new THREE.Mesh(scissorBlade(sg), IM.steel));
    cableWrist(o, SB.L, true); o.gape = [0.253, 0.253]; o.fire = 0.7; o.snip = true;
    o.tipAt = h => { const a = h.open * o.gape[1]; g.position.set(SB.BEND + SB.GAP, SB.L * Math.sin(a), -SB.L * (1 - Math.cos(a))); }; // the lower blade's point is the working tip, however far open the blades are
  } else if (type === 'needle') { // the needle driver: short stout jaws, closed on the needle
    for (const sg of [1, -1]) { const m = new THREE.Mesh(jawGeo(0.34, 0.15, 1.0, 0.3, sg, 0.012), IM.steel); m.position.y = sg * 0.075; jaw(1.0, sg, m); }
    cableWrist(o, 1.0); o.gape = [0, 0]; loadNeedle(o);
  }
  return o;
}

// ---------- what the wrist does ----------
// Each hand's wrist. q: how the end of its instrument is turned from where a straight instrument's would lie; room, f:
// how much of the bend that is asked for there is room for (robRoom), as last looked into (at: when it is looked into
// next) and as followed; and what is asked of it (robWant): kind, with p, t, n and sid.
const RP = {};
for (const h of HANDS) RP[h.key] = { q: new THREE.Quaternion(), room: 1, f: 1, at: 0, kind: null, p: new V3(), t: new V3(), n: new V3(), sid: -1 };
const _rsee = new V3(), _rx = new V3(), _ry = new V3(), _rz = new V3(), _rd = new V3(), _rv = new V3(), _rn = new V3(), _ro = new V3(), _rb = new V3(), _ra = new V3(), _rl = new V3(), _ru = new V3(), _rs = new V3(), _rs0 = new V3();
const _rm = new THREE.Matrix4(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion(), _rqS = new THREE.Quaternion(), _rqW = new THREE.Quaternion(), _rqI = new THREE.Quaternion();
// A turn of the end of an instrument is a roll about its own length and then a bend away from straight. f of the bend of
// the turn q, with all of its roll: out.
const _rqT = new THREE.Quaternion(), _rqN = new THREE.Quaternion();
function robPart(q, f, out) {
  const n = Math.hypot(q.z, q.w);
  if (n < 1e-6) _rqT.identity(); else _rqT.set(0, 0, q.z / n, q.w / n);
  _rqN.copy(_rqT).invert();
  return out.copy(q).multiply(_rqN).slerp(_rqI, 1 - f).multiply(_rqT);
}
// The turn (q) that lays the end of an instrument with its back along z and its hinge as near x as that allows. x not
// given: level, the way a straight instrument lies.
function robFrame(z, x, q) {
  if (x) _rx.copy(x); else _rx.set(z.z, 0, -z.x);
  _rx.addScaledVector(z, -_rx.dot(z)); if (_rx.lengthSq() < 1e-8) _rx.set(1, 0, 0).addScaledVector(z, -z.x);
  _rx.normalize(); _ry.crossVectors(z, _rx);
  return q.setFromRotationMatrix(_rm.makeBasis(_rx, _ry, z));
}
// What is asked of this hand's wrist just now (W.kind, null for nothing: it lies straight):
//   pull    it holds tissue: the jaws lie along the pull, toward where the tissue lay (p); t: the line of what is held
//   aim     toward p: the step's next target, a bleeding point, or what the other hand is to take hold of
//   across  at p the jaws lie across the line t: a pedicle to be sealed
//   along   at p the jaws lie along the line t: a bite of peritoneum on the way down an incision
//   onto    at p the tip comes down onto a surface that faces n: the cup's rim, for the scissors
//   stitch  at p the needle is to pass square to the line t, turning down into tissue that faces n: the cuff
function robWant(h, W) {
  W.kind = null;
  if (!S.running || S.ended || h.exch > 0) return;
  const st = STEPS[S.step], pl = h.grab && h.grab.pull, k = st.side;
  if (pl) {
    W.kind = 'pull'; W.p.copy(pl.nat);
    const A = pl.curve === 'flap' ? VUF.q0 : pl.curve && curG(h.grab.side)[pl.curve === 'tube' ? 'tubeCur' : pl.curve];
    if (A) sampleArr(A, Math.min(1, pl.u + 0.04), W.t).sub(sampleArr(A, Math.max(0, pl.u - 0.04), _rv)); else W.t.set(0, 0, 0);
    return;
  }
  if (h.inst === 'bipolar' && S.bleeders.length) { W.kind = 'aim'; S.bleeders[0].pt(W.p); return; }
  const H = st.hold;
  if (H && h.inst === 'grasper' && !(H.wanted && !H.wanted()) && !H.has()) { W.kind = 'aim'; H.at(W.p); return; } // on its way to take hold
  const n = st.next && st.next(), tool = n && (n.tool || st.tool);
  if (!n || n.act === 'button' || (n.hand && n.hand !== h.key) || (tool === 'any' ? CTRL.mode === 'mouse' && h.key !== ACTIVE : h.inst !== tool && h.inst !== st.alt)) return; // nothing to go to, or not this hand's work
  W.kind = 'aim'; W.p.copy(n.p);
  if (st.kind === 'meso') { // a bite of mesosalpinx: along under the tube, toward the cornu
    const A = curG(k).tubeAtt, u = nearestUOnArr(A, n.p);
    sampleArr(A, Math.max(0, u - 0.05), W.t).sub(sampleArr(A, Math.min(1, u + 0.05), _rv)); W.kind = 'along';
  } else if (n.bite) { // a bite on a marked line: along the line, toward the next. The last bite of a line lies as the one before it did.
    const P = st.path();
    if (P.length > 1) { W.t.copy(P[1]).sub(P[0]); W.sid = S.step; }
    if (W.sid === S.step) W.kind = 'along';
  } else if (st.seal) { st.at(st.uT + 0.03, W.t).sub(st.at(st.uT - 0.03, _rv)); W.kind = 'across'; }
  else if (st.kind === 'colp') { // out from the cup's axis, through the rim
    _rv.setFromMatrixColumn(UT.M, 1).normalize(); W.n.set(0, 0.1, 0).applyMatrix4(UT.M).sub(n.p).negate();
    W.n.addScaledVector(_rv, -W.n.dot(_rv)).normalize(); W.kind = 'onto';
  } else if (st.kind === 'cuff') { W.t.setFromMatrixColumn(VG.M, 0).normalize(); W.n.setFromMatrixColumn(VG.M, 1).normalize(); W.kind = 'stitch'; }
}
// Where that would have the end of the instrument lie, with its tip at T on the straight line s0 from its port: q.
// It lies as the work wants (robLie), but never so that the instrument hides its own tip from the scope: the end stands
// at least 40 degrees off the line of sight, and across the picture it does not fold back over its own shaft. Nor
// is it laid into the surface its tip is on.
function robAsk(h, W, T, s0, q) {
  robLie(h, W, T, s0, q);
  _rz.set(0, 0, 1).applyQuaternion(q); _rv.copy(T).sub(camera.position).normalize(); // back along the end of the instrument, and the line of sight to its tip
  const on = -_rz.dot(_rv), P = h.pick, up = P.hit && h.near && !h.grab ? _rz.dot(P.normal) : 1;
  _rd.copy(_rz).negate().addScaledVector(_rv, -on); _ru.copy(s0).addScaledVector(_rv, -s0.dot(_rv)).normalize(); // how the end, and the shaft, lie across the picture
  const back = _rd.dot(_ru);
  if (on <= 0.75 && back >= 0 && up >= 0.15) return;
  if (back < 0) _rd.addScaledVector(_ru, -back);
  if (_rd.lengthSq() < 1e-4) _rd.copy(_ru);
  const o = Math.min(on, 0.75); _rz.copy(_rd.normalize().multiplyScalar(Math.sqrt(1 - o * o)).addScaledVector(_rv, o)).negate();
  if (up < 0.15) _rz.addScaledVector(P.normal, 0.17 - _rz.dot(P.normal)).normalize();
  robFrame(_rz, _rn.set(1, 0, 0).applyQuaternion(q), q);
}
// How the work wants it to lie. Short of its target the end is turned toward it, or rather toward a point 4 cm beyond it
// on the line from the port, so that it straightens as the tip arrives; within 3 cm it turns to lie as the work at the
// target wants.
function robLie(h, W, T, s0, q) {
  if (W.kind === 'pull') { // across what it has hold of, and as the tissue is drawn out, along the pull
    const far = sstep(0.25, 0.9, T.distanceTo(W.p)), line = W.t.lengthSq() > 1e-8;
    if (line) { _rn.copy(W.t).normalize(); _rd.copy(s0).addScaledVector(_rn, -s0.dot(_rn)); if (_rd.lengthSq() < 0.01) _rd.copy(s0); } else _rd.copy(s0);
    robFrame(_rz.copy(_rd).normalize().negate(), line ? _rn : null, q);
    if (far > 0) q.slerp(robFrame(_rz.copy(T).sub(W.p).normalize(), line ? _rn : null, _rq2), far);
    return;
  }
  robFrame(_rz.copy(W.p).sub(h.port).normalize().multiplyScalar(4).add(W.p).sub(T).normalize().negate(), null, q);
  if (W.kind === 'aim') return;
  if (W.kind === 'across') { // square to the line, as near straight on as that allows, the hinge along the line
    _rn.copy(W.t).normalize(); _rd.copy(s0).addScaledVector(_rn, -s0.dot(_rn)); if (_rd.lengthSq() < 0.01) _rd.copy(s0);
    _rz.copy(_rd).normalize().negate(); if (_rn.x * _rz.z - _rn.z * _rz.x < 0) _rn.negate(); // of the hinge's two ways round, the one nearer level
    robFrame(_rz, _rn, _rq2);
  } else if (W.kind === 'along') { // along the line, whichever way is nearer straight on, a jaw to each side of the sheet as the scope sees it
    _rz.copy(W.t).normalize(); if (_rz.dot(s0) > 0) _rz.negate();
    _rv.copy(camera.position).sub(T); robFrame(_rz, _rn.crossVectors(_rv, _rz), _rq2);
  } else if (W.kind === 'onto') { // turned from straight on toward the surface, to within 35 degrees of square to it; the blades open away from it
    _rv.copy(W.n).negate(); const a = Math.acos(clamp(s0.dot(_rv), -1, 1));
    _ru.crossVectors(s0, _rv); _rd.copy(s0); if (_ru.lengthSq() > 1e-8) _rd.applyAxisAngle(_ru.normalize(), clamp(a - 35 * DEG, 0, 75 * DEG));
    robFrame(_rz.copy(_rd).negate(), _rn.crossVectors(_rd, W.n), _rq2);
  } else { // stitch. The needle lies in the jaws at 45 degrees (loadNeedle): its plane is to stand square to the line, and its curve to turn down into the tissue. Of the two ways round, the one nearer straight on.
    _rn.copy(W.n).addScaledVector(W.t, -W.n.dot(W.t)).normalize(); _rv.crossVectors(W.t, _rn); // up out of the tissue, and across the line
    _rz.copy(_rv).add(W.t).multiplyScalar(-Math.SQRT1_2); _rx.copy(_rv).sub(W.t).multiplyScalar(Math.SQRT1_2); if (_rz.dot(s0) > 0) { _rz.negate(); _rx.negate(); }
    _rq2.setFromRotationMatrix(_rm.makeBasis(_rx, _ry.crossVectors(_rz, _rx), _rz));
  }
  q.slerp(_rq2, 1 - sstep(0.9, 3.2, T.distanceTo(W.p)));
}
// How much of the bend asked for (in the turn qW from the straight lie qS) there is room for: the end of the instrument,
// from its tip back to where its shaft begins, must pass through nothing that a shaft cannot sweep through. Tried
// whole, then at three quarters, a half and a quarter.
function robRoom(h, sub, qS, qW) {
  for (let f = 1; f > 0.1; f -= 0.25) {
    _rb.set(0, 0, 1).applyQuaternion(_rq.copy(qS).multiply(robPart(qW, f, _rq2)));
    RAY.set(_ro.copy(h.grp.position).addScaledVector(_rb, 0.4), _rb);
    if (!shaftBlocked(RAY.intersectObjects(PICKS, false), sub.w.reach - 0.4)) return f;
  }
  return 0;
}
// The joints that hold the end of the instrument as q says, with its tip where the hand's is and its shaft through the
// port. Returns how far the most turned of them is turned.
function robSolve(h, sub, q) {
  const w = sub.w;
  _rx.set(1, 0, 0).applyQuaternion(q); _ry.set(0, 1, 0).applyQuaternion(q); _rz.set(0, 0, 1).applyQuaternion(q);
  _rb.copy(sub.g.position).applyQuaternion(q).add(h.grp.position).addScaledVector(_rz, w.b); // the first joint
  _rs.copy(h.port).sub(_rb).normalize(); // back up the shaft, to begin with from there
  if (w.joints) { // in the jaws' own frame: turn the two pairs of hinges until the shaft, from where it leaves the wrist, runs through the port
    _ro.copy(h.port).sub(_rb).addScaledVector(_rz, w.b); _rl.set(_ro.dot(_rx), _ro.dot(_ry), _ro.dot(_rz)); // the port
    let a = Math.atan2(-_rl.y, _rl.z), b = Math.asin(clamp(_rl.x / _rl.length(), -1, 1));
    for (let i = 0; i < 9; i++) { // Newton's method on the two angles; where the shaft has to run is looked at again every third time
      if (i % 3 === 0) { wristRun(w, a, b, _ra, _ru); _rs.copy(_rl).sub(_ra).normalize(); }
      wristRun(w, a, b, _ra, _ru); const ex = _ru.x - _rs.x, ey = _ru.y - _rs.y;
      wristRun(w, a + 1e-3, b, _ra, _rd); const xa = (_rd.x - _ru.x) * 1e3, ya = (_rd.y - _ru.y) * 1e3;
      wristRun(w, a, b + 1e-3, _ra, _rd); const xb = (_rd.x - _ru.x) * 1e3, yb = (_rd.y - _ru.y) * 1e3, det = xa * yb - xb * ya;
      if (Math.abs(det) < 1e-9) break;
      a -= (ex * yb - ey * xb) / det; b -= (ey * xa - ex * ya) / det;
    }
    w.ax = a; w.ay = b;
    return Math.max(Math.abs(a), Math.abs(b));
  }
  for (let i = 0; i < 4; i++) { // the link lies square to the jaws' pin, and the shaft pitches from the link toward that pin's line
    _rl.copy(_rs).addScaledVector(_rx, -_rs.dot(_rx)); if (_rl.lengthSq() < 1e-8) _rl.copy(_rz);
    _rl.normalize(); _ra.copy(_rb).addScaledVector(_rl, w.a); _rs.copy(h.port).sub(_ra).normalize();
  }
  w.yaw = Math.atan2(-_rl.dot(_ry), _rl.dot(_rz)); w.pitch = Math.atan2(_rs.dot(_rx), _rs.dot(_rl));
  return Math.max(Math.abs(w.yaw), Math.abs(w.pitch));
}
// Hold this hand's instrument: called from updateHands in place of the straight line from port to tip, once the tip is
// placed and the jaws are set. The wrist makes for as much of the bend asked of it as there is room for, as keeps its
// joints within its working range (or, for holding tissue up, within all of its range), and as does not hide the
// tip. A hand that is not being driven keeps its wrist as it is, as an arm of the robot does when its control is let
// go; but one that holds tissue goes on lying along its pull, and one that has let go of tissue while it was not
// being driven straightens (kind 'let').
function robPose(h, dt) {
  const sub = h.sub[h.inst], w = sub.w, W = RP[h.key], T = h.grp.position, q = h.grp.quaternion, holds = !!(h.grab && h.grab.pull);
  if (sub.tipAt) sub.tipAt(h);
  robFrame(_rz.copy(_rs0.copy(T).sub(h.port).normalize()).negate(), null, _rqS);
  const at = (Q, f) => robSolve(h, sub, q.copy(_rqS).multiply(robPart(Q, f, _rq))); // the joints for f of the bend of the turn Q, and how far the most turned of them is turned
  if (h.ptr.on || h.exch > 0 || holds || !S.running) {
    robWant(h, W);
    if (W.kind) { robAsk(h, W, T, _rs0, _rqW); _rqW.premultiply(_rq.copy(_rqS).invert()); } else _rqW.identity();
    if ((W.at -= dt) <= 0) { W.at = 0.1; W.room = W.kind ? robRoom(h, sub, _rqS, _rqW) : 1; }
    W.f = damp(W.f, W.room, 12, dt);
    // How far a joint may turn for this; and how end-on to the scope the end may come: as robAsk has it or, where a straight
    // instrument would itself be more end-on than that, a few degrees more than the straight one. Part of a bend can be
    // more end-on than all of it, or than none, so every eighth is tried, from the most down.
    const cap = W.kind === 'pull' ? w.lim : w.ease, most = Math.max(0.75, _rsee.copy(T).sub(camera.position).normalize().dot(_rs0) + 0.06);
    const ok = f => at(_rqW, f) <= cap && -_rb.set(0, 0, 1).applyQuaternion(q).dot(_rsee) <= most;
    let k = 8; while (k > 0 && !ok((W.f * k) / 8)) k--;
    W.q.slerp(robPart(_rqW, (W.f * k) / 8, _rq), 1 - Math.exp(-(h.exch > 0 ? 30 : 9) * dt));
  } else if (W.kind === 'pull' || W.kind === 'let') { W.kind = 'let'; W.q.slerp(_rqI, 1 - Math.exp(-6 * dt)); }
  if (at(W.q, 1) > w.lim) { // on its way there it is asked for more than a joint can do: as much of the bend as it can
    let lo = 0, hi = 1;
    for (let i = 0; i < 6; i++) { const f = (lo + hi) / 2; if (at(W.q, f) > w.lim) hi = f; else lo = f; }
    robPart(W.q, lo, W.q); at(W.q, 1);
  }
  if (w.joints) w.joints.forEach((j, i) => { if (i % 2) j.rotation.y = w.ay / 2; else j.rotation.x = w.ax / 2; });
  else { w.link.rotation.x = w.yaw; w.sh.rotation.y = w.pitch; }
}

// ---------- the set, and the case ----------
// The robot's own of the instruments on the hysterectomy's tray. The needle driver keeps its name, and the
// suction-irrigator is the bedside assistant's, a straight one.
const ROB = {
  inst: {
    grasper: { name: 'Cadiere forceps', short: 'Cadiere', hud: 'CADIERE FORCEPS', word: 'Cadiere forceps', use: INST.grasper.use },
    bipolar: { name: 'Vessel sealer, curved jaw', short: 'Vessel sealer', hud: 'VESSEL SEALER', word: 'vessel sealer', use: INST.bipolar.use },
    hook: { name: 'Monopolar curved scissors', short: 'Scissors', hud: 'MONOPOLAR SCISSORS', word: 'monopolar scissors', use: 'Hold to burn, with the blades open, and trace the incision. A right-click or C closes the blades: a cold cut, which nothing in this case needs.' }
  },
  sub: {}
};
for (const h of HANDS) {
  const set = ROB.sub[h.key] = { suction: h.std.suction };
  for (const t of ['grasper', 'bipolar', 'hook', 'needle']) { set[t] = robInst(t); set[t].g.visible = false; h.grp.add(set[t].g); }
}
const RTLH = Object.assign({}, TLH, {
  id: 'rtlh', kit: ROB, name: 'Robot-assisted total laparoscopic hysterectomy', blurb: 'The same operation with wristed robotic instruments. 21 steps.',
  brief: [TLH.brief[0],
    'She is in lithotomy and Trendelenburg with a uterine manipulator and colpotomy cup in place, and the robot is docked. 8 mm endoscope, two 8 mm robotic instruments, pneumoperitoneum at 15 mmHg. You are looking toward the pelvis: her right is on the right of the screen.',
    'The instruments are wristed. You place the tip, as in every case, and the wrist turns the jaws by itself to suit the step in hand. The suction is the bedside assistant\'s, a straight one.']
});
