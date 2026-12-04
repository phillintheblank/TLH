// ---------- the pelvis under its peritoneum ----------
// The pelvis of 04-anatomy.js is the uterus and its ligaments, the bladder, the bowel and a plain wall. This file lays
// over it what a pelvis at laparoscopy shows besides: the promontory and psoas standing out of the wall; the iliac
// vessels, the ureter, the nerves and the cords of the umbilical folds, each under peritoneum that is draped over it;
// the peritoneum behind the cervix, whole: one sheet across the cul-de-sac, raised over each uterosacral ligament; the broad ligament laid onto
// the sidewall; and the sigmoid over the left brim. It also holds the retroperitoneum that the anatomy case shows
// through its windows. A case that is `dressed` has all of it (the hysterectomy and the anatomy case); the others have
// the plain pelvis, with the ureters and iliac vessels of 04-anatomy.js (wallCords). Nothing here is built until a
// case first asks for it (axDress), so a page whose cases never do carries the code and no more.
const AX = { on: false, made: false, picks: [], c: { R: {}, L: {} }, win: {}, nCap: 0, shell: {}, dirty: true, sig: 0, sigP: 0, bowel: { c: vecArr(7), a: vecArr(64) }, rv: 0, rvP: 0, sigKey: '', rest: {}, vgInv: new THREE.Matrix4() }; // sig: the sigmoid swept toward the midline; rv: the rectum let down behind an opened rectovaginal space; both are set by a case
const AX_GREAT = { cia: 1, eia: 1, eiv: 1, iia: 1, lciv: 'L', rciv: 'R', aorta: '', ivc: '' }; // the great vessels that lie under this pelvis's peritoneum where an instrument can come, and whose side each is (1: the side it is drawn on): energy on the peritoneum over one is a vascular injury, as on the plain pelvis's iliac vessels
const COLX = { nerve: C(240, 232, 204), umb: C(214, 150, 132), urachus: C(226, 176, 160) };
const _x1 = new V3(), _x2 = new V3(), _x3 = new V3(), _xs = new V3(), _xq = new V3();
const axS = k => (k === 'R' ? 1 : -1);

// how far the promontory, and the spine above it, stand out of the posterior wall
const scH = (x, z) => 1.3 * Math.exp(-Math.pow((x - 0.3) / 2.6, 2)) * sstep(5.0, 8.6, z) * (1 - 0.2 * sstep(8.6, 10, z)) * (1 - sstep(12.5, 16.5, z));
function scFloor(x, z, lift, out) { // a point on the posterior wall, promontory included, raised by lift
  const cs = clamp(x / bowlR(z, 0)[0], -0.98, 0.98);
  return bowlPoint(cs, -Math.sqrt(1 - cs * cs), z, scH(x, z) + 0.06 + (lift || 0), out);
}

// ---------- where things lie ----------
// A place on the pelvic wall is [th, z, d]: th degrees round the wall from the side (0) toward the front (90) or the
// back (-90), on the named side; z along the pelvis (cephalad positive); d how far under the peritoneum, in cm (a
// negative d stands proud of it, as a fold does). The promontory and the spine above it stand out of the back wall.
// The iliac artery's course is AX_IA: the common iliac from the aortic bifurcation, in the midline above the
// promontory, down the flank of the fifth lumbar vertebra to divide about 3 cm from the middle of the promontory; then,
// as the external iliac, obliquely out to the sidewall and down the medial edge of psoas to the inguinal ligament,
// below the deep ring. Psoas is a low swell of the wall outside the artery: lateral to it, and above it at the brim.
const AX_K = 0.12; // cm to a degree round the wall, near enough, for laying one thing beside another
const AX_IA = [[-88, 14.4, 0.1], [-80.5, 12.6, 0.1], [-72.5, 10.7, 0.1], [-65, 9.0, 0.1], [-54.5, 8.55, 0.08], [-44, 8.05, 0.06], [-33, 7.45, 0.05], [-21.5, 6.75, 0.03], [-10, 5.95, 0], [1, 5.0, -0.03], [12, 3.7, -0.06], [23, 1.5, -0.08], [33, -2.6, -0.05], [40, -4.7, 1.7]];
const AX_BIF = 3; // which of those is the bifurcation
// the artery's course laid flat (x: round the wall in cm, z: along it), led on in a straight line above the aortic bifurcation
const AX_CH = spline([[-119.7, 22]].concat(AX_IA.slice(0, 13)).map(q => new V3(q[0] * AX_K, 0, q[1])), vecArr(81));
function axOut(th, z) { // how far outside the iliac artery a place on the wall lies, in cm (negative: inside it, toward the pelvis)
  const x = th * AX_K; let bd = 1e9, sg = 1;
  for (let i = 0; i < 80; i++) {
    const a = AX_CH[i], b = AX_CH[i + 1], ex = b.x - a.x, ez = b.z - a.z, px = x - a.x, pz = z - a.z, t = clamp((px * ex + pz * ez) / (ex * ex + ez * ez), 0, 1), dx = px - ex * t, dz = pz - ez * t, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; sg = ex * pz - ez * px >= 0 ? 1 : -1; }
  }
  return sg * Math.sqrt(bd);
}
function axBeside(u, off, d) { // a place beside the artery: u along its course (0 above the aortic bifurcation, 1 at the inguinal ligament), off cm outside it
  const a = sampleArr(AX_CH, u, _x1), t = _x2.subVectors(sampleArr(AX_CH, Math.min(1, u + 0.01), _x2), sampleArr(AX_CH, Math.max(0, u - 0.01), _x3)).normalize();
  return [(a.x - t.z * off) / AX_K, a.z + t.x * off, d];
}
const axPsoas = (th, z) => { const u = (axOut(th, z) - 0.12) / 3.5; return u <= 0 || u >= 1 ? -0.2 : 0.52 * Math.pow(Math.sin(Math.PI * u), 0.7) * sstep(0.5, 2.7, z) * (1 - sstep(12.4, 14.4, z)) - 0.2; };
const axBump = (th, z, s) => (th < 0 ? scH(bowlR(z, 0)[0] * Math.cos(th * DEG) * s, z) : 0) + Math.max(0, axPsoas(th, z));
const axPt = (q, s, out) => (q.isVector3 ? (out || new V3()).copy(q) : bowlPoint(s * Math.cos(q[0] * DEG), Math.sin(q[0] * DEG), q[1], axBump(q[0], q[1], s) - (q[2] == null ? axFloor(q[0], q[1]) - 0.14 : q[2]), out || new V3()));
// The wall as this case has it, with the promontory and psoas standing out of it: what the peritoneum over a cord lies on (Drape).
const axLean = h => lerp(1, 0.55, sstep(0.02, 0.3, h)); // muscle under the peritoneum: less fat over its belly (h: how far psoas stands out of the wall there)
const AXW = { mat: MAT.bowl, pt: (th, z, s, o) => axPt([th, z, 0], s, o), fat: (p, th, z) => fatAt(p) * axLean(axPsoas(th, z)), col(th, z, s, c) {
  wallCol(Math.sin(th * DEG), z, c); const hp = axPsoas(th, z), e = hp > 0 ? (hp + 0.2) / 0.52 : 0, h = th < 0 ? scH(bowlR(z, 0)[0] * Math.cos(th * DEG) * s, z) / 1.3 : 0; // darker over the muscle, paler over the bone
  c[0] *= (1 - 0.05 * e) * (1 + 0.05 * h); c[1] *= (1 - 0.1 * e) * (1 + 0.1 * h); c[2] *= (1 - 0.1 * e) * (1 + 0.1 * h);
} };
// Under the peritoneum of the sidewall lies a shallow bed with three hollows: the pararectal space, the obturator fossa
// (the lateral paravesical space) and the medial paravesical space beside the bladder. axFloor is how far under the
// peritoneum their floor lies at (th, z); a hollow is given by its midline and its half-width, in cm.
const HOLLOW = [
  { D: 1.1, R: 2.0, line: [[-55, 5.6], [-50, -1.4]] },
  { D: 0.3, R: 2.3, line: [[-16, 3.0], [-2, -0.4], [10, -2.8]] },
  { D: 1.2, R: 1.2, line: [[18, -6.1], [46, -5.9]] }
];
function axFloor(th, z) {
  let d = 0.5;
  for (const h of HOLLOW) {
    let m = 9;
    for (let i = 0; i < h.line.length - 1; i++) {
      const a = h.line[i], b = h.line[i + 1], ax = a[0] * 0.1, bx = b[0] * 0.1, px = th * 0.1, ex = bx - ax, ez = b[1] - a[1];
      const t = clamp(((px - ax) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1); m = Math.min(m, Math.hypot(px - ax - ex * t, z - a[1] - ez * t));
    }
    d += h.D * (1 - sstep(0.35 * h.R, h.R, m));
  }
  return d;
}

// ---------- windows in the peritoneum ----------
// A window is a set of capsules on the wall (two places and a half-width). Opened, the wall's peritoneum is not drawn
// inside it (PEEL, which the wall's material reads), from the middle outward.
function axWindow(name, s, caps) {
  AX.win[name] = { i0: AX.nCap, n: caps.length, g: 0, goal: 0 };
  for (const c of caps) { const i = AX.nCap++, a = axPt([c[0][0], c[0][1], 0], s), b = axPt([c[1][0], c[1][1], 0], s); PEEL.a.value[i].set(a.x, a.y, a.z, -1); PEEL.b.value[i].set(b.x, b.y, b.z, 0); PEEL.a.value[i].r = c[2]; }
}
function axWinSd(name, p) { // how far outside a window, fully opened, p lies (negative: inside)
  const w = AX.win[name]; let d = 9;
  for (let i = w.i0; i < w.i0 + w.n; i++) { const a = PEEL.a.value[i], b = PEEL.b.value[i]; _x1.set(b.x - a.x, b.y - a.y, b.z - a.z); _x2.set(p.x - a.x, p.y - a.y, p.z - a.z); d = Math.min(d, _x2.addScaledVector(_x1, -clamp(_x2.dot(_x1) / _x1.lengthSq(), 0, 1)).length() - a.r); }
  return d;
}
function axSeen(name, p, m) { // does the scope's line of sight to p, a place under the peritoneum, come in through the window (by a margin m)?
  const d = _xs.subVectors(p, CAM.pivot).normalize(); let t = 0.2;
  while (t < 4 && !inBowl(p.x - d.x * t, p.y - d.y * t, p.z - d.z * t)) t += 0.2;
  return axWinSd(name, _xq.copy(p).addScaledVector(d, -t)) < -(m || 0);
}
function axWindows() { // write each window's state where the material reads it
  for (const k in AX.win) { const w = AX.win[k]; for (let i = w.i0; i < w.i0 + w.n; i++) { PEEL.a.value[i].w = w.g > 0.001 ? PEEL.a.value[i].r : -1; PEEL.b.value[i].w = (1 - easeIO(w.g)) * 2.7; } }
}

// ---------- what is laid over the pelvis ----------
function axReg(mesh, ent, side, extra, list) { mesh.userData = Object.assign({ ent, side: side || null }, extra || {}); mesh.visible = false; mesh.castShadow = true; mesh.receiveShadow = true; if (mesh.material.userData.depth) mesh.customDepthMaterial = mesh.material.userData.depth; scene.add(mesh); (list || AX.picks).push(mesh); return mesh; } // list: for what is not the pelvis's own (a case's findings), the list it is kept in
function axShown(list, on) { for (const m of list) { m.visible = on; const i = PICKS.indexOf(m); if (on && i < 0) PICKS.push(m); else if (!on && i >= 0) PICKS.splice(i, 1); } } // what is on a list is drawn, and can be pointed at, only while what it belongs to is shown
// A cord under the peritoneum: an artery, a vein, a nerve, the ureter, the cord in a fold. o.r: its radius along its
// length; o.col, or o.paint for a colour that is not one all along; o.pulse: how much it beats; o.live: its course is worked out again each frame (it is fixed to
// something that moves); o.flat with o.wallN: a band lying flat on the wall, o.flat times as wide as it is thick; o.mid:
// it lies in the midline and belongs to neither side; o.show: how much of its colour the peritoneum over it lets through.
// A cord that keeps to the wall and stands out of it anywhere has the wall's peritoneum draped over it (c.drape),
// and is itself seen only where a window is opened. One that lies wholly under the wall has none: nothing of it
// shows until then. Nor has one that is fixed to something that moves, or is o.bare: it lies under something else.
function axCord(k, id, ent, pts, n, o) {
  const s = axS(k), t = new Tube(n, o.m || 10, o.mat || MAT.vessel, 1, o.uv || 4);
  axReg(t.mesh, ent, o.mid ? null : k, { tube: t, cord: id });
  const c = Object.assign({ id, k, s, t, A: vecArr(n), pts, u0: 0, u1: 1 }, o);
  if (pts.length) spline(pts.map(q => axPt(q, s)), c.A);
  if (!o.bare && !o.live) { const d = axLay(c, new Drape(n, s, AXW), c.A); if (d.rises) { c.drape = d; axReg(d.mesh, ent, o.mid ? null : k, Object.assign({ cord: id }, d.pick)); } }
  return (AX.c[k][id] = c);
}
const axLay = (c, d, A) => d.lay(A, c.u0, c.u1, u => c.r(u, 0), c.wallN ? c.flat : 1); // lay a cord's peritoneum along the course it keeps while the peritoneum is whole
// What the sigmoid mesocolon lies on at the left brim: the left ureter and common iliac artery pass under its root (the
// intersigmoid recess), so the sheet rides over them instead of letting them poke through it. Sweep the sigmoid to the
// midline and the sheet goes with it, and they lie bare.
function axUnderMeso(p, lat) { // the artery is ridden over everywhere; the ureter only lateral to the sheet's root, so that with the sigmoid swept the root lies down beside it
  let y = -99;
  for (const id of lat > 0 ? ['cia', 'ur'] : ['cia']) { const c = AX.c.L[id], A = c.A, n = A.length - 1; for (let i = 0; i <= n; i++) { const q = A[i], dx = q.x - p.x, dz = q.z - p.z, d = Math.sqrt(dx * dx + dz * dz), r = c.r(i / n, 0); if (d < r + 0.9) y = Math.max(y, q.y + (r + 0.14) * sstep(r + 0.9, r + 0.3, d) - (id === 'ur' ? 0.6 * (1 - lat) : 0)); } }
  return y;
}
function axNrm(p, N) { const r = bowlR(p.z, 0); N.set(-p.x / (r[0] * r[0]), -(p.y - BOWL_YC) / (r[1] * r[1]), 0).normalize(); } // toward the pelvis from a place on its wall: the way a flat cord lying on the wall faces
function axDraw(c, time) {
  const pl = c.pulse ? 1 + c.pulse * pulse(time) : 1, r = u => c.r(u, time) * pl, paint = c.paint || tintOf(c.col);
  c.t.set(c.A, c.u0, c.u1, r, paint, c.flat, c.wallN ? axNrm : null);
  if (c.drape) c.drape.rise(r, paint, c.show == null ? 0.65 : c.show);
}
const axTaper = (r, a, b) => u => r * sstep(0, a || 0.001, u) * (1 - sstep(1 - (b || 0.001), 1, u)); // a cord that sinks out of sight at its ends
MAT.vessel = wet({ map: TEX.cord, mr: [1.2, 1.8], bs: 0.2 });
MAT.retro = wet({ map: TEX.card, tri: { k: 0.24, n: 0.4, m: 1 }, bs: 0.9, side: THREE.DoubleSide });
function axMakeWall() { // the cords, the muscle and bone that stand out of the wall, and the opened sidewall
  const UB = AX_BIF / (AX_IA.length - 1); // how far along the iliac artery's course it divides
  for (const k of ['R', 'L']) {
    const s = axS(k), R = k === 'R', T = (id, ent, pts, n, o) => axCord(k, id, ent, pts, n, o);
    // the common iliac artery, continuing along the brim as the external iliac; the internal iliac turns down from it
    T('cia', 'cia', AX_IA, 57, { r: () => 0.5, col: COL.iliacA, pulse: 0.035, u1: UB, m: 12 });
    T('eia', 'eia', AX_IA, 57, { r: () => 0.45, col: COL.iliacA, pulse: 0.035, u0: UB, m: 12 });
    // the veins: the external iliac below and medial to its artery, the internal iliac deep to its artery; they join
    // behind the arterial bifurcation
    T('eiv', 'eiv', [[-60, 8.0, 0.95], [-50, 7.6, 0.6], [-39, 7.0, 0.4], [-28, 6.3, 0.3], [-16, 5.4, 0.3], [-4, 4.4, 0.25], [8, 1.4, 0.25], [20, -2.8, 0.2], [25, -4.1, 0.8], [28.5, -5.0, 1.9]], 53, { r: axTaper(0.36, 0.06), flat: 1.5, wallN: true, col: COL.iliacV, m: 12 });
    T('iia', 'iia', [[-66.5, 9.35, 0.25], [-57.5, 8.1, 0.25], [-48.5, 7.05, 0.42], [-38, 5.7, 0.55], [-30.5, 3.9, 0.6], [-27, 2.0, 0.58], [-25, -0.6, 0.45], [-22, -2.3, 0.35]], 33, { r: u => lerp(0.4, 0.26, u) * sstep(-0.02, 0.05, u), col: COL.art, pulse: 0.05 });
    // its posterior division leaves about 3 cm below the bifurcation and turns back toward the greater sciatic foramen
    T('iiap', 'iiap', [[-48.5, 7.05, 0.42], [-50, 6.0, 0.75], [-52.5, 5.1, 1.15], [-55.5, 4.3, 1.7]], 13, { r: u => lerp(0.3, 0.22, u) * (1 - sstep(0.85, 1, u)), col: COL.art, pulse: 0.05 });
    T('iiv', 'iiv', [[-60, 8.0, 0.95], [-54.5, 7.1, 0.9], [-46, 6.0, 0.85], [-37.5, 4.5, 0.76], [-32.5, 2.8, 0.68], [-31, 0.8, 0.64], [-29.5, -1.4, 0.58], [-27.5, -3.0, 0.55]], 33, { r: u => lerp(0.3, 0.26, u), flat: 1.4, wallN: true, col: COL.vein });
    // the umbilical artery: patent at first, it runs forward between the bladder and the sidewall (a centimetre off the
    // wall, under the anterior leaf) once the sidewall is opened, then up the front wall as the cord that raises the medial umbilical fold
    const front = [[50, -4.5, -0.15], [62, -3.0, -0.12], [70, 0, -0.1], [76, 4.6, -0.1], [80, 9.5, -0.1], [84, 15.5, -0.05]];
    const um = T('umb', 'umb', [[-22, -2.3, 0.35], [-14, -3.0, -0.2], V(4.55 * s, -0.9, -3.9), V(4.25 * s, 0.3, -4.7), V(3.9 * s, 1.7, -5.1)].concat(front), 61, { r: u => lerp(0.2, 0.27, sstep(0.3, 0.55, u)), col: COLX.umb });
    // With the peritoneum whole it lies on the wall under the anterior leaf (A0); with the sidewall opened it is seen as the cord it is (A1).
    um.A1 = um.A.map(p => p.clone()); um.A0 = vecArr(61); spline([[-22, -2.3, 0.35], [-14, -3.0, 0.3], [-2, -3.9, 0.3], [12, -4.6, 0.28], [26, -5.0, 0.2]].concat(front).map(q => axPt(q, s)), um.A0); axLay(um, um.drape, um.A0);
    // the obturator nerve, artery and vein, from above down, on the floor of the obturator fossa to the obturator canal
    T('obn', 'obn', [[-26, 9.4, 1.2], [-23, 7.0, null], [-17, 4.0, null], [-9.5, 1.2, null], [-0.5, -1.6, null], [7, -3.2, null], [11.5, -4.0, 1.5]], 33, { r: () => 0.15, col: COLX.nerve, flat: 0.65, mat: MAT.cord });
    T('sva', 'sva', [], 21, { r: axTaper(0.11, 0.04, 0.12), col: COL.art, pulse: 0.05, live: true }).cp = vecArr(5); // the superior vesical artery, from the open first part of the umbilical artery to the bladder
    T('oba', 'obv', [[-26.5, 2.4, 0.55], [-21, 1.5, null], [-13, -0.1, null], [-4.5, -2.2, null], [3.5, -3.8, null], [8, -4.3, null], [11.5, -4.5, 1.5]], 29, { r: () => 0.12, col: COL.art, pulse: 0.05 });
    T('obv', 'obv', [[-31, 1.3, 0.85], [-23, 0.6, null], [-14, -0.7, null], [-5, -2.8, null], [3, -4.3, null], [8, -4.75, null], [11.5, -4.95, 1.5]], 29, { r: () => 0.16, col: COL.vein });
    // the ureter: down psoas, over the iliac vessels at the brim (at the bifurcation on the right, a little higher on
    // the left), down the sidewall medial to the internal iliac artery, under the uterine artery and forward to the bladder
    const low = [[-38, -2, -0.02], V(3.5 * s, -3.0, -4.5), V(2.7 * s, -2.1, -6.5), V(1.9 * s, -1.0, -8.0)];
    T('ur', 'ureter', (R ? [[-57, 17, 0.1], [-58.5, 14, 0.05], [-61, 11.4, -0.05], [-64.5, 9.35, -0.57], [-61.5, 8.0, -0.05], [-56.5, 6.5, 0.05], [-52, 5.0, 0.05], [-49.5, 3.4, 0.05], [-48, 1.2, 0.05]]
      : [[-57, 17, 0.1], [-59, 14.2, 0.05], [-63, 12, -0.05], [-70, 10.15, -0.57], [-67, 8.6, -0.3], [-60, 6.9, 0.05], [-53.5, 5.2, 0.05], [-50, 3.6, 0.05], [-48.5, 1.4, 0.05]]).concat(low), 65,
    { r: (u, time) => ureterR(k, u, time || 0) * sstep(0, 0.05, u), paint: ureterCol(k), beat: true, mat: MAT.cord });
    // the hypogastric nerve: a band 3 to 4 mm wide, from where the superior hypogastric plexus divides about 2 cm below
    // the promontory, down the side of the rectum medial and dorsal to the ureter (nearer to it on the left than on the
    // right), and then along the lateral side of the uterosacral ligament. Its last three points go with that ligament.
    const hg = T('hgn', 'hgn', [], 41, { r: axTaper(0.05, 0.04, 0.14), col: COLX.nerve, flat: 3.5, wallN: true, mat: MAT.cord, live: true });
    hg.cp = (R ? [[-84, 5.7, 0.2], [-74, 5.0, 0.2], [-65.5, 3.9, 0.2], [-62.5, 2.2, 0.2], [-62, 0.6, 0.18]] : [[-84, 5.7, 0.2], [-72, 5.0, 0.2], [-61.5, 3.9, 0.2], [-58, 2.2, 0.2], [-57.5, 0.6, 0.18]]).map(q => axPt(q, s)).concat(vecArr(3));
    // on psoas, lateral to the iliac artery: the genitofemoral nerve. In the infundibulopelvic ligament and above the
    // brim, lateral to the ureter: the ovarian vessels. Up the front wall, medial to the deep ring: the inferior epigastric vessels.
    T('gfn', 'gfn', Array.from({ length: 18 }, (_, i) => 0.12 + 0.05 * i).map(u => axBeside(u, lerp(1.5, 0.75, u), 0.04)), 41, { r: axTaper(0.075, 0.02, 0.06), col: COLX.nerve, mat: MAT.cord, show: 0.3 }); // it lies a little deeper than the vessels and the ureter, in the fascia on the muscle, so it raises the peritoneum less
    T('ovv', 'ip', [[-46, 8.15, -0.7], [-48.5, 9.2, -0.25], [-49, 11, -0.08], [-47.5, 13.5, 0.02], [-46.5, 17, 0.1], [-47, 22, 0.3]], 25, { r: u => lerp(AX.win[k] && AX.win[k].g > 0.35 ? 0.14 : 0.37, 0.2, sstep(0, 0.2, u)) * (1 - sstep(0.8, 1, u)), col: COL.ip, mat: MAT.cord }); // its first centimetre covers the end of the ligament's fold
    // Where the infundibulopelvic ligament reaches the brim in this case: over the external iliac vessels, 2 to 3 cm lateral to the ureter
    AX.ipTo = AX.ipTo || {}; AX.ipTo[k] = axPt([-46, 8.15, -0.7], s);
    // with the sidewall opened the ligament's fold of peritoneum is gone with the rest, and its vessels are left as a cord
    T('ovl', 'ip', [], 17, { r: () => 0.13, col: COL.ip, mat: MAT.cord, live: true, bare: true });
    T('epa', 'epi', [[35, -3.1, 0.12], [46.5, -2.1, 0.03], [58.2, 0.6, 0.02], [66.2, 4.5, 0.02], [72, 9.5, 0.02], [77, 15, 0.02]], 33, { r: axTaper(0.1, 0.05), col: COL.art, pulse: 0.04 });
    T('epv', 'epi', [[32, -3.2, 0.12], [44, -2.1, 0.03], [55.8, 0.6, 0.02], [63.8, 4.5, 0.02], [70, 9.5, 0.02], [75, 15, 0.02]], 33, { r: axTaper(0.13, 0.05), col: COL.vein });
    // the uterine vessels' last centimetre, from where the other cases end them on the wall to the internal iliac vessels
    T('uao', 'ua', [SIDEK[s].uaO, [-21, -2.6, 0.12], [-22, -2.3, 0.35]], 9, { r: () => 0.17, col: COL.art, pulse: 0.07 });
    T('uvo', 'ua', [SIDEK[s].uaO.clone().add(V(0.06 * s, -0.24, -0.3)), [-25, -3.1, 0.45], [-28, -3.0, 0.75]], 9, { r: () => 0.22, col: COL.vein });
    // the deep uterine vein: from the side of the cervix, under the ureter, to the internal iliac vein
    T('duv', 'duv', [V(1.2 * s, 1.2, 0.35), V(3.35 * s, -3.8, -4.75), [-33, -3.3, 0.6], [-28, -3.0, 0.75]], 21, { r: () => 0.2, col: COL.vein, live: true });
    // psoas: a low swell of the wall outside the artery, under peritoneum like the rest of the wall
    const pg = paramSurface(66, 54, (u, v, p, c) => { // a sheet over the whole of that part of the wall, proud of it only where the muscle is
      const th = lerp(-96, 46, u), z = lerp(0.3, 14.8, v), h = axPsoas(th, z), e = (h + 0.2) / 0.52;
      bowlPoint(s * Math.cos(th * DEG), Math.sin(th * DEG), z, h + (th < 0 ? scH(bowlR(z, 0)[0] * Math.cos(th * DEG) * s, z) : 0), p); c[0] = 1 - 0.05 * e; c[1] = 1 - 0.1 * e; c[2] = 1 - 0.1 * e;
    }, { su: 4, sv: 4, flip: R });
    const pf = fatAttr(pg).attributes.fat.array, pc = pg.attributes.color.array; for (let i = 0; i < pf.length; i++) pf[i] *= axLean(((1 - pc[i * 3]) / 0.05) * 0.52 - 0.2); // muscle under it: less fat over its belly, and as much as the rest of the wall where it rises out of the wall
    axReg(new THREE.Mesh(pg, MAT.bowl), 'psoas', k);
    // the opened sidewall: the bed and its three hollows, muscle where muscle lies bare (psoas, obturator internus), and
    // the pale ligament over the bone of the promontory
    const sg = paramSurface(70, 60, (u, v, p, c) => {
      const th = lerp(-94, 90, u), z = lerp(-8.45, 13.6, v), d = axFloor(th, z), ps = sstep(0.3, 1.1, axOut(th, z)) * sstep(-1.5, 1, z), ob = sstep(1.2, 1.9, d) * sstep(-24, -16, th) * (1 - sstep(8, 16, th)), mu = Math.max(ps, ob), dk = 1 - 0.12 * sstep(0.6, 1.9, d);
      axPt([th, z, d], s, p); const bn = th < -60 ? 0.5 * sstep(0.45, 1.1, scH(p.x, z)) : 0;
      c[0] = lerp(lerp(1.02, 0.86, mu), 1.06, bn) * dk; c[1] = lerp(lerp(0.95, 0.5, mu), 1.1, bn) * dk; c[2] = lerp(lerp(0.8, 0.44, mu), 1.08, bn) * dk;
    }, { su: 3, sv: 3, flip: R });
    AX.shell[k] = axReg(new THREE.Mesh(sg, MAT.retro), 'retro', k);
    // the cardinal ligament as the opened sidewall shows it: the web between the uterine artery above and the deep uterine vein
    // below, from the side of the cervix and upper vagina, where it is attached, to the internal iliac vessels on the sidewall
    AX.web = AX.web || {}; AX.web[k] = new Strip(26, 5, MAT.card, 3, 1); axReg(AX.web[k].mesh, 'card', k, { strip: AX.web[k] });
    // this side's window: the pararectal fossa, the internal iliac vessels from the bifurcation down, along the external
    // iliac vessels, and the obturator fossa and paravesical space
    axWindow(k, s, [[[-56, 6.2], [-46, -0.4], 1.65], [[-38, 6.2], [-33, 2.4], 1.9], [[-60, 8.3], [-42, 6.4], 1.35], [[-30, 7.0], [-6, 5.2], 1.5], [[-6, 5.2], [8, 3.6], 1.6], [[8, 3.6], [20, 1.2], 1.5],
      [[20, 1.2], [28, -1.4], 1.3], [[-24, 3.4], [-6, 0.8], 2.3], [[-6, 0.8], [16, -3.2], 2.4], [[16, -3.2], [40, -5.4], 1.7], [[-36, -0.4], [-22, -4.2], 1.8], [[44, -5.9], [64, -5.6], 1.25], [[-54, 8.0], [-30, 7.0], 1.2]]);
  }
  // In the midline, in front of the lumbar spine and the promontory. Places are given as on the right; beyond -90 is the left.
  const M = (id, ent, pts, n, o) => axCord('R', id, ent, pts, n, Object.assign({ mid: true }, o));
  // the aorta above its bifurcation; the vena cava to its right, formed behind the right common iliac artery by the two
  // common iliac veins. The left one crosses the front of the fifth lumbar vertebra, under the left common iliac artery.
  M('aorta', 'aorta', [[-90.3, 13.5, 0.2], [-91.5, 15.4, 0.14], [-92.5, 18.5, 0.14], [-92.5, 22, 0.2]], 13, { r: u => lerp(0.42, 0.8, sstep(0, 0.3, u)), col: COL.iliacA, pulse: 0.03, m: 14 });
  M('lciv', 'lciv', [[-120, 8.0, 0.95], [-113, 9.4, 0.78], [-104, 10.4, 0.6], [-93, 11.3, 0.56], [-83, 12.2, 0.6], [-78, 13.3, 0.7]], 33, { r: u => lerp(0.3, 0.36, sstep(0, 0.4, u)), flat: 1.8, wallN: true, col: COL.iliacV, m: 12 });
  M('rciv', 'rciv', [[-60, 8.0, 0.95], [-66, 9.6, 0.98], [-72, 11.4, 0.92], [-78, 13.3, 0.7]], 17, { r: () => 0.34, flat: 1.6, wallN: true, col: COL.iliacV, m: 12 });
  M('ivc', 'ivc', [[-78, 13.3, 0.7], [-76.5, 15.2, 0.6], [-76, 18.5, 0.6], [-76, 22, 0.7]], 13, { r: u => lerp(0.4, 0.5, sstep(0, 0.3, u)), flat: 1.9, wallN: true, col: COL.iliacV, m: 14 });
  // the middle sacral artery and vein, down the midline over the promontory
  M('msa', 'msv', [[-91, 13.6, 0.75], [-90.4, 11.6, 1.05], [-89.6, 9.6, 0.45], [-89.6, 8.3, 0.3], [-90, 6.6, 0.3], [-90, 4.6, 0.35]], 25, { r: axTaper(0.07, 0.04, 0.1), col: COL.art, pulse: 0.05 });
  M('msv', 'msv', [[-87.6, 11.5, 0.7], [-88.2, 9.6, 0.45], [-88.5, 8.3, 0.32], [-88.8, 6.6, 0.32], [-88.8, 4.6, 0.36]], 21, { r: axTaper(0.09, 0.04, 0.1), col: COL.vein });
  // the superior hypogastric plexus: an open web of fine nerves in front of the aortic bifurcation, the left common
  // iliac vein and the promontory, a little to the left of the midline. Two trunks begin together in the fork of the
  // aorta, draw a centimetre apart, ride over the vein and lie on the bone below it; about 2 cm below the promontory
  // each goes on as its side's hypogastric nerve. Finer branches pass obliquely from one trunk to the other, and a
  // twig leaves each to the side. Each place is [degrees round, cm along, depth under the peritoneum].
  const pxL = [[-93.6, 12.6, 0.3], [-97.2, 11.5, 0.12], [-99, 10.4, 0.13], [-99, 9.4, 0.42], [-98.4, 8.2, 0.44], [-97.4, 7, 0.42], [-95.8, 5.75, 0.24]];
  const pxR = [[-91.8, 12.6, 0.3], [-91.5, 11.7, 0.12], [-91.7, 10.8, 0.14], [-92, 9.8, 0.42], [-92, 8.6, 0.44], [-90.6, 7.4, 0.44], [-87.6, 6.5, 0.4], [-84.2, 5.75, 0.24]];
  const px = (id, pts, r, flat) => M(id, 'shp', pts, pts.length * 4 + 1, { r, flat, wallN: true, col: COLX.nerve, mat: MAT.cord }), mid = (a, b, sag) => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, Math.max(a[2], b[2])], b]; // mid: a branch from a to b that sags a little toward the feet
  px('shp', pxL, axTaper(0.04, 0.05, 0.05), 2.2); px('shpR', pxR, axTaper(0.04, 0.05, 0.05), 2.2);
  [[pxL[1], pxR[2]], [pxR[3], pxL[4]], [pxL[3], pxR[4]], [pxL[5], pxR[6]]].forEach((e, i) => px('shp' + 'ABCD'[i], mid(e[0], e[1], 0.15), () => 0.026, 1.6));
  [[pxL[4], [-101.5, 7.2, 0.44], [-104, 6.2, 0.46]], [pxR[2], [-87.5, 10, 0.3], [-85, 9, 0.44]]].forEach((pts, i) => px('shp' + 'EF'[i], pts, u => 0.026 * (1 - sstep(0.6, 1, u)), 1.6));
  // the window over them: the peritoneum in front of the fifth lumbar vertebra and the promontory
  axWindow('pre', 1, [[[-90, 10.4], [-90, 9.6], 1.95], [[-90, 9.6], [-90, 7.3], 1.9], [[-100, 10.6], [-107, 9.9], 1.3], [[-78, 10.8], [-69, 9.5], 1.4]]);
  // the urachus: the single fold in the midline of the front wall, from the bladder to the umbilicus
  axCord('R', 'ura', 'ura', [[90, -4.7, 0], [90, -3, -0.1], [90, 1, -0.14], [90, 6, -0.14], [90, 11.5, -0.12], [90, 16.5, -0.05]], 33, { r: axTaper(0.24, 0.08), col: COLX.urachus, mid: true, mat: MAT.cord });
  // the promontory and the lumbar spine above it, under peritoneum
  const g = paramSurface(40, 48, (u, v, p, c) => {
    const x = lerp(-4.9, 5.5, u), z = lerp(3.2, 18.5, v), e = sstep(0, 0.1, Math.min(u, 1 - u, v, 1 - v)), h = scH(x, z) / 1.3;
    scFloor(x, z, lerp(-0.3, 0, e), p); c[0] = 1 + 0.05 * h; c[1] = 1 + 0.1 * h; c[2] = 1 + 0.1 * h;
  }, { su: 2, sv: 3, flip: true });
  axReg(new THREE.Mesh(fatAttr(g), MAT.bowl), 'prom');
}

// ---------- the peritoneum behind the cervix ----------
// In the other cases the uterosacral ligament is a cord in the open and the posterior leaf ends at its foot, with the
// parametrium to be seen under it. Here the peritoneum behind the cervix is whole, and it is one sheet from sidewall
// to sidewall: the peritoneum of the cul-de-sac (AX.cds). From the wall on one side it rises over that side's
// ligament as a rounded ridge, through which a little of the ligament shows, comes down into the cul-de-sac, crosses
// the midline, rises over the other ligament and comes down to the other wall. In front it is fixed to the back of the
// cervix and vagina, which is the front wall of the cul-de-sac (AX.pouch); behind and below it passes into the
// rectosigmoid's own covering and into the peritoneum of the floor, with no edge anywhere.
// It is tissue, and not a surface worked out afresh for each position of the uterus. Every place on it is a place in
// the peritoneum, settled once with the uterus in the middle (axLayBehind). Over a ligament it is fixed to the
// ligament. FOLD.REACH cm or more from a ligament it is fixed to what it lies on, the floor or the wall, or the bowel,
// with which it goes if the bowel is moved. Between, it goes with the ligament less and less the further from it:
// so when the uterus is moved the ridges go with their ligaments and the sheet beside them stretches on one side and
// gathers on the other, and a ligament never overruns the place where its own peritoneum comes down. It carries the
// wall's pattern from where it lies at rest (MAT.fold), which stretches with it. The posterior leaf goes on below its foot (AX.skirt), on each side: beside the
// cervix down onto the ligament, which lies under the foot there and which it meets along the line where a sheet drawn
// tight over it would touch it, and further out, where the two have parted, down to the floor of the pararectal fossa.
// Leaf and sheet meet the cervix along one line down its side (axCorner).
AX.skirt = {}; AX.land = {}; // land: where each column of a skirt comes down, worked out once a frame
// What that peritoneum lies on and hangs from is read from a frame: each ligament's course (usl), the vagina (VM, and
// VMi back from the world to it) and the rectosigmoid's course (bowel). AXF.live is where they are now. AXF.rest is
// where they are with the uterus in the middle and the bowel where this pelvis lays it, which axLayBehind fills.
const AXF = { live: { usl: { R: AN.side.R.uslArr, L: AN.side.L.uslArr }, VM: VG.M, VMi: AX.vgInv, bowel: AN.rectumArr }, rest: { usl: { R: vecArr(17), L: vecArr(17) }, VM: new THREE.Matrix4(), VMi: new THREE.Matrix4(), bowel: vecArr(64) } };
let AF = AXF.live; // the frame in use
// The sheet across a ligament. FOLD.CAP of the way from the crest to the lateral foot, and as far on the medial side,
// it lies on the ligament: a little way off the ligament's surface, all round its top. Beyond that it is on stretch.
// A sheet on stretch leaves a rod along the line where the straight line from its far edge touches the rod, so that is
// where each side of it leaves the ligament, and where the skirt above comes down onto it.
// NS: its points along the ligaments, from the cervix. Across, from the right wall to the left: NL from the lateral foot
// up to the crest, the crest, one on the ligament's medial side, NM across the cul-de-sac from where it leaves the
// right ligament to where it reaches the left, and the same again in reverse (NT in all). P: how much steeper than its
// chord it leaves a ligament (it flattens toward its foot). SWEEP: how far it sweeps out toward the midline before it
// is down, for each centimetre the ligament stands high; NECK: how much less beside the cervix. REACH: how far from a
// ligament the sheet still goes with it when it moves. DIP: how far down the back of the vagina it is fixed, in the
// midline. GAP: see axFoldLand.
const FOLD = { CAP: 0.26, P: 2.3, GAP: 0.7, NS: 20, NL: 7, NM: 23, NT: 41, SWEEP: 1.3, NECK: 0.7, REACH: 3, DIP: 1.3 };
// A ligament where the sheet crosses it, sx along it: its middle (C), the way along it (T), the way square to it that
// leads away from the floor (U), the way square to both that leads to the sidewall (N), and how far from its middle
// the peritoneum over it lies (R). dx, dz: how far its middle is from where it lies at rest. F: the sheet's lateral
// foot there, and phi how far round the ligament from its top the sheet leaves it on that side; A, phm and E: where it
// comes down on the medial side, how far round it leaves, and the place it leaves from.
const mkFS = () => ({ C: new V3(), T: new V3(), U: new V3(), N: new V3(), F: new V3(), A: new V3(), E: new V3(), R: 0, dx: 0, dz: 0, phi: 0, phm: 0, sx: 0 }), FS = { R: mkFS(), L: mkFS() }, _fdb = new V3();
const axCornerAt = y => lerp(32, 49, sstep(-0.2, 1.6, y)) * DEG; // how far round from the back of the cervix the line where leaf and sheet meet it lies, y cm up the uterus from the top of the vagina (negative: down the vagina)
// A place on it. It runs from the posterior leaf's foot, down past where the uterosacral ligament leaves the cervix, and on down the vagina.
function axCorner(k, y, o) { const ph = axCornerAt(y) * axS(k), r = (y >= 0 ? utR(y) : 1.87) + 0.07; return o.set(r * Math.sin(ph), y, r * Math.cos(ph) * 0.94).applyMatrix4(AF.VM); }
function axMakeBehind() {
  const { NS, NT, NL, NM } = FOLD, st = AX.cds = new Strip(NS, NT, MAT.fold, 1, 1, true), strip = face => { const j = Math.floor(Math.min(face.a, face.b, face.c) / NS); return j < (NT - 1) / 2 ? j : NT - 2 - j; }; // strip: how many strips of the sheet lie between a face and its own side's lateral foot
  // Over a ligament the sheet is the ligament; lateral to that it is the foot of the posterior leaf; between the two ligaments it is the peritoneum of the cul-de-sac, which belongs to neither side.
  axReg(st.mesh, 'wall', null, { strip: st, entAt: face => { const j = strip(face); return j < NL - 3 ? 'post' : j <= NL + 2 ? 'usl' : 'wall'; }, sideAt: face => (strip(face) > NL + 2 ? null : Math.min(face.a, face.b, face.c) < (NS * (NT - 1)) / 2 ? 'R' : 'L') });
  for (const k of ['R', 'L']) { AX.skirt[k] = new Strip(22, 6, MAT.fold, 1, 1, k === 'R'); axReg(AX.skirt[k].mesh, 'post', k, { strip: AX.skirt[k] }); AX.land[k] = vecArr(22); }
  for (const s of [st, AX.skirt.R, AX.skirt.L]) { const n = s.ns * s.nt; for (const a of ['fat', 'ves']) s.geo.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n), 1)); for (const a of ['rest', 'restN']) s.geo.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 3), 3)); } // all three are the wall's own peritoneum, raised off it: each place on them has the wall's colour, fat and vessels, and its pattern, from where it lies at rest (axRestHere)
  // What axLayBehind settles. For each side at each place along its ligament: lat, the sheet's lateral foot; E0, where it leaves
  // the ligament on the medial side at rest; s, how far across the cul-de-sac from the right ligament to the left that
  // side's part of it is down; med, the place where it is down, with the place on the bowel nearest it (mb) and how far
  // it goes with the bowel (mw). And the same two for each place across the cul-de-sac (bi, bw).
  const two = f => ({ R: f(), L: f() });
  AX.lay = { lat: two(() => vecArr(NS)), E0: two(() => vecArr(NS)), med: two(() => vecArr(NS)), s: two(() => new Float32Array(NS)), mb: two(() => new Uint8Array(NS)), mw: two(() => new Float32Array(NS)), bi: new Uint8Array(NS * NM), bw: new Float32Array(NS * NM) };
  // The pouch is one surface, the serosa of the cervix carried on down the back of the vagina, drawn as two meshes that
  // meet along one of its rows just under a colpotomy's line: the part above goes with the uterus; the part below stays
  // with the vagina and closes with it when a cuff is sutured (axPouchFit). Each row keeps the points and the normals
  // the whole surface gave it, so with the uterus in place no join shows.
  const whole = paramSurface(16, 20, (u, v, p, c) => {
    const y = 0.5 - 6 * v, ph = lerp(-1, 1, u) * axCornerAt(y), r = lerp(1.875, utR(Math.max(0, y)) + 0.03, sstep(-0.1, 0.2, y)), k = 1 + 0.035 * (fbm3(r * Math.sin(ph) * 0.55 + 3, y * 0.55, r * Math.cos(ph) * 0.94 * 0.55 + 7, 3) - 0.5) * sstep(-0.1, 0.2, y), rim = sstep(0.75, 0.2, y) * sstep(-0.6, 0.3, y);
    p.set(r * Math.sin(ph) * k, y, r * Math.cos(ph) * 0.94 * k); c[0] = 1.1 + 0.12 * rim; c[1] = 1.22 + 0.3 * rim; c[2] = 1.2 + 0.3 * rim;
  }, { su: 1, sv: 2, flip: true });
  const rows = (j0, j1, to) => { // rows j0 to j1 of it, as a mesh of their own
    const g = new THREE.BufferGeometry(), a = 17 * j0; for (const n of ['position', 'normal', 'color', 'uv']) { const A = whole.attributes[n]; g.setAttribute(n, new THREE.BufferAttribute(A.array.slice(a * A.itemSize, 17 * (j1 + 1) * A.itemSize), A.itemSize)); }
    g.setIndex(Array.from(whole.index.array.slice(96 * j0, 96 * j1), q => q - a)); g.computeBoundingSphere(); const m = axReg(new THREE.Mesh(g, MAT.uterus), 'vagina'); to.add(m); return m; };
  AX.pouch = rows(0, 2, UT.g); AX.pouchV = rows(2, 20, VG.g); AX.pouchV.z0 = Float32Array.from(AX.pouchV.geometry.attributes.position.array); AX.pouchV.front = 99;
}
function axPouchFit() { // the vaginal part of the pouch as the cuff is closed: drawn together front to back as the vagina's own wall is (cuffLocal)
  const m = AX.pouchV; if (Math.abs(S.cuff.front - m.front) < 1e-4) return; m.front = S.cuff.front;
  const P = m.geometry.attributes.position, a = P.array, z0 = m.z0; for (let i = 0; i < a.length; i += 3) a[i + 2] = z0[i + 2] * (1 - cuffClose(z0[i]) * sstep(-2.6, -0.3, z0[i + 1]) * 0.97);
  P.needsUpdate = true; m.geometry.computeVertexNormals();
}
// The place on the rectosigmoid nearest to (x, z) in plan: which point of its course, and how far off.
const _nb = [0, 0];
function axNearBowel(x, z) { const R = AF.bowel; let b = 0, bd = 1e9; for (let i = 0; i < 36; i++) { const d = Math.hypot(R[i].x - x, R[i].z - z); if (d < bd) { bd = d; b = i; } } _nb[0] = b; _nb[1] = bd; return _nb; }
// How high what a sheet comes down onto stands at (x, z): the floor of the pelvis, or the rectosigmoid where it lies
// there. A millimetre under the surface of either: a sheet that comes down to it passes into it there, and where the
// sheet lies on it, it is what is seen. A fold of peritoneum ends on an organ; it does not pass through it.
function axGround(x, z) {
  const r = bowlR(z, 0), r0 = r[0], r1 = r[1]; let k = 1, sn = -1;
  for (let n = 0; n < 3; n++) { const cs = clamp(x / (r0 * k + 0.1), -0.97, 0.97); sn = -Math.sqrt(1 - cs * cs); k = 1 + 0.07 * (fbm3(cs * 1.3 + 5, sn * 1.3 + 2, z * 0.16, 3) - 0.5); } // the wall is uneven: the place on it that lies straight under (x, z) is found in three steps
  const y = BOWL_YC + (r1 * k + 0.1) * sn, N = axNearBowel(x, z), R = AF.bowel[N[0]], rr = rectR(N[0] / (AF.bowel.length - 1)) - 0.1;
  return N[1] < rr ? Math.max(y, R.y + Math.sqrt(rr * rr - N[1] * N[1])) : y;
}
// What a sheet hanging from p comes down onto: that, straight under it, or the back of the vagina where that lies under it.
function axDrop(p, o) {
  const py = p.y; o.set(p.x, axGround(p.x, p.z), p.z);
  // the vagina is a slanting tube: where the line straight down from p meets it, worked out in the vagina's own frame
  const e = AF.VM.elements, q = _xq.set(o.x, py, o.z).applyMatrix4(AF.VMi), dx = -e[1], dy = -e[5], dz = -e[9] / 0.94, qz = q.z / 0.94, A = dx * dx + dz * dz, B = q.x * dx + qz * dz, C = q.x * q.x + qz * qz - 3.53, D = B * B - A * C;
  if (C <= 0) { if (q.y < 0.6) o.y = Math.max(o.y, py); } else if (D > 0 && A > 1e-6) { const t = (-B - Math.sqrt(D)) / A, y = q.y + t * dy; if (t > 0 && y < 0.6 && y > -6.5) o.y = Math.max(o.y, py - t); }
  return o;
}
function axFoldAt(k, sx) { // side k's ligament where the sheet crosses it, sx along it (FS)
  const f = FS[k], A = AF.usl[k], T = f.T; sampleArr(A, sx, f.C);
  T.subVectors(sampleArr(A, Math.min(1, sx + 0.04), T), sampleArr(A, Math.max(0, sx - 0.04), _fdb)).normalize();
  f.U.set(0, 1, 0).addScaledVector(T, -T.y).normalize(); f.N.crossVectors(T, f.U); if (f.N.x * axS(k) < 0) f.N.negate();
  sampleArr(AXF.rest.usl[k], sx, _fdb); f.dx = f.C.x - _fdb.x; f.dz = f.C.z - _fdb.z;
  f.R = drapeOver(uslR(sx)) + 0.04 * sstep(0, 0.1, uslR(sx)); f.sx = sx; return f; // under peritoneum the ligament is a band with loose tissue round it: the ridge it raises is rounder than the cord the other cases draw
}
const axFoldCap = (f, e, phi, o) => o.copy(f.C).addScaledVector(f.N, e * f.R * Math.sin(phi)).addScaledVector(f.U, f.R * Math.cos(phi)); // a place on the peritoneum over the ligament: phi round it from its top, toward the sidewall (e = 1) or toward the midline (-1)
function axFoldTan(f, P, e, drop) { // how far round the ligament from its top the straight line from P touches it, on side e. drop: P is where the sheet comes down, and it leaves steeper than its chord
  const a = e * _fdb.subVectors(P, f.C).dot(f.N), b = _fdb.dot(f.U) * (drop || 1), rho = Math.hypot(a, b);
  return rho <= f.R ? 0 : clamp(Math.atan2(a, b) + (a < 0 && b < 0 ? TAU : 0) - Math.acos(f.R / rho), 0, 2.4); // P below the ligament and a little to the other side of it: the sheet goes on round the ligament's side and under it
}
// A place on the lateral side of a ridge: t from the crest (0) to the sheet's lateral foot (1), which is in the wall.
// Beyond the ligament it comes down hollow, steeply at first and then flattening onto what it meets, and it lies on the
// vagina where that lies under it. Beside the cervix that part of it closes onto the line down the vagina's side.
function axFoldLat(k, f, t, o) {
  if (t <= FOLD.CAP) return axFoldCap(f, 1, (f.phi * t) / FOLD.CAP, o);
  const q = (t - FOLD.CAP) / (1 - FOLD.CAP), E = axFoldCap(f, 1, f.phi, _x2), near = 1 - sstep(0, 0.16, f.sx); // q: 0 where it leaves the ligament, 1 at its foot
  o.lerpVectors(E, f.F, q); o.y = lerp(E.y, f.F.y, 1 - Math.pow(1 - q, FOLD.P)); if (q < 1) o.y = Math.max(o.y, axDrop(o, _x3).y);
  return near > 0 ? o.lerp(axCorner(k, -0.2 - 6 * t, _x2), near) : o;
}
// Across a ridge: v from the sheet's lateral foot (0) over the crest (0.5) to where it leaves the ligament for the cul-de-sac (FOLD.VM).
FOLD.VM = 0.5 + 0.5 * FOLD.CAP;
const axFoldOn = (k, f, v, o) => (v <= 0.5 ? axFoldLat(k, f, 1 - 2 * v, o) : axFoldCap(f, -1, (f.phm * (2 * v - 1)) / FOLD.CAP, o));
// The sheet's lateral foot at sx along side k's ligament, and how far round the ligament the sheet leaves for it. The
// foot lies near the ligament, and goes with it as any place that near does: less, the further out it lies at rest.
function axFootLat(k, sx) {
  const f = FS[k], A = AX.lay.lat[k], x = sx * (FOLD.NS - 1), i = Math.min(Math.floor(x), FOLD.NS - 2), F = f.F.lerpVectors(A[i], A[i + 1], x - i), mu = Math.max(0, 1 - Math.hypot(F.x - f.C.x + f.dx, F.z - f.C.z + f.dz) / FOLD.REACH);
  F.x += mu * f.dx; F.y = f.C.y; F.z += mu * f.dz; axDrop(F, F); f.phi = axFoldTan(f, F, 1, FOLD.P); return f;
}
// A place on a ridge's lateral side or its crest: sx along the ligament from the cervix, v across from the lateral foot (0) to the crest (0.5).
function axFoldPt(k, sx, v, o) { axFoldAt(k, sx); return axFoldLat(k, axFootLat(k, sx), 1 - 2 * v, o); }
// Where a sheet that comes down from P meets the lateral side of the ridge at sx: on the ligament, where its straight line
// touches it, or (t: 0 to 1) further down the ridge's lateral side. Beside the cervix, where the leaf's foot stands over
// the ligament, that is on the ligament, never nearer the crest than halfway down its side: the crest stays the ridge's
// own, to be seen and to be clicked. Further out it is in the wall, FOLD.GAP cm beyond the sheet's foot: the hollow
// between the ridge and the sidewall is then a trough with the wall for its floor, and not a crease along the ligament.
function axFoldLand(k, sx, P, t, o) {
  axFoldAt(k, sx); const f = axFootLat(k, sx), on = f.phi > 0 ? (FOLD.CAP * Math.min(f.phi, axFoldTan(f, P, 1))) / f.phi : 0, far = sstep(0.04, 0.3, sx), m = Math.max(t, on, lerp(0.5 * FOLD.CAP, 1, far));
  axFoldLat(k, f, m, o); if (m < 1) return o;
  _fdb.subVectors(f.F, f.C).setY(0).normalize(); return axDrop(o.copy(f.F).addScaledVector(_fdb, FOLD.GAP * far), o);
}
// The sheet's front edge, between the two ligaments: fixed to the back of the cervix and vagina just under their
// surface, and FOLD.DIP cm further down the vagina in the midline than at the ligaments. From there it comes back and
// down to the rectum: the bottom of the cul-de-sac. tau: across it, from the right ligament (0) to the left (1).
function axAttach(tau, o) {
  const a = _x2.copy(FS.R.E).applyMatrix4(AF.VMi), b = _x3.copy(FS.L.E).applyMatrix4(AF.VMi), bell = Math.pow(Math.sin(Math.PI * tau), 0.6);
  const ph = lerp(Math.atan2(a.x, a.z / 0.94), Math.atan2(b.x, b.z / 0.94), tau), r = lerp(lerp(Math.hypot(a.x, a.z / 0.94), Math.hypot(b.x, b.z / 0.94), tau), 1.84, Math.min(1, 3 * bell));
  return o.set(r * Math.sin(ph), lerp(a.y, b.y, tau) - FOLD.DIP * bell, r * Math.cos(ph) * 0.94).applyMatrix4(AF.VM);
}
// A place in the bottom of the cul-de-sac: on the sheet in the midline, where it comes back from the vagina to the rectum.
function axCdsAt(o) { const P = AX.cds.pos, n = (FOLD.NT >> 1) * FOLD.NS * 3; return o.set((P[n] + P[n + 3]) / 2, (P[n + 1] + P[n + 4]) / 2, (P[n + 2] + P[n + 5]) / 2); }
// The sheet as it lies in the frame in use. bR, bL: how far each side's sidewall is opened (0 to 1). Where the
// sidewall's peritoneum is opened the ridge opens with it, as a ureter's does: its lateral side and its crest draw
// back to the ligament's medial side, the ligament is seen bare, and the cul-de-sac's peritoneum still comes up to it.
// rv: how far the rectovaginal space is opened (0 to 1). That is done through the bottom of the cul-de-sac: the sheet's
// front edge is cut from the vagina and goes down with the rectum, and the back of the vagina is bare between the ligaments.
// Between the ligaments each side's part of the sheet comes down, hollow, from where it leaves its ligament (E) to
// where it is down (A), and those two places apart it is what it lies on. Where the two parts overlap, close behind the
// cervix, neither is down before it meets the other, and the sheet hangs between the two ligaments.
function axSheet(bR, bL, rv) {
  const { NS, NT, NL, NM, CAP, P: PW, VM, REACH } = FOLD, st = AX.cds, P = st.pos, L = AX.lay, B = AF.bowel, B0 = AXF.rest.bowel, o = _x1, fR = FS.R, fL = FS.L;
  const put = (i, j) => { const n = (j * NS + i) * 3; P[n] = o.x; P[n + 1] = o.y; P[n + 2] = o.z; };
  for (let i = 0; i < NS; i++) {
    const sx = i / (NS - 1), ER = L.E0.R[i], EL = L.E0.L[i], sR = L.s.R[i], sL = L.s.L[i], span = Math.hypot(EL.x - ER.x, EL.z - ER.z) || 1, lR = clamp(REACH / span, sR, 1), lL = clamp(REACH / span, 1 - sL, 1);
    // How far a place across the cul-de-sac goes with each ligament (aR, aL); what is left of it stays where it lies, or goes with the bowel. (x0, z0): where it lies at rest; b, w: the place on the bowel nearest it there, and how far it goes with the bowel.
    const goes = (tau, b, w, x0, z0) => { const aR = Math.max(0, 1 - tau / lR), aL = Math.max(0, 1 - (1 - tau) / lL), fix = (1 - aR - aL) * w; o.x = x0 + aR * fR.dx + aL * fL.dx + fix * (B[b].x - B0[b].x); o.z = z0 + aR * fR.dz + aL * fL.dz + fix * (B[b].z - B0[b].z); };
    axFoldAt('R', sx); axFoldAt('L', sx);
    for (const k of ['R', 'L']) { // where each side's part of it is down, and where it leaves its ligament for there
      const f = FS[k], a = L.med[k][i]; goes(k === 'R' ? sR : sL, L.mb[k][i], L.mw[k][i], a.x, a.z); f.A.set(o.x, axGround(o.x, o.z), o.z);
      f.phm = axFoldTan(f, f.A, -1, PW); axFoldCap(f, -1, f.phm, f.E); axFootLat(k, sx);
    }
    for (const k of ['R', 'L']) { const f = FS[k], bare = k === 'R' ? bR : bL; for (let j = 0; j <= NL + 1; j++) { const v = j <= NL ? j / (2 * NL) : 0.5 + 0.25 * CAP; axFoldOn(k, f, bare ? lerp(v, VM, bare) : v, o); put(i, k === 'R' ? j : NT - 1 - j); } }
    const gR = fR.A.y, gL = fL.A.y, hR = fR.E.y - gR, hL = fL.E.y - gL, cRx = fR.E.x - ER.x - fR.dx, cRz = fR.E.z - ER.z - fR.dz, cLx = fL.E.x - EL.x - fL.dx, cLz = fL.E.z - EL.z - fL.dz; // c: how far each ligament's edge has moved besides, as it turns and the sheet leaves it higher or lower
    for (let m = 0; m < NM; m++) {
      const tau = m / (NM - 1), tR = Math.max(0, 1 - tau / sR), tL = Math.max(0, 1 - (1 - tau) / (1 - sL)), n = i * NM + m; // tR, tL: how far short of being down each side's part of it is here
      goes(tau, L.bi[n], L.bw[n], lerp(ER.x, EL.x, tau), lerp(ER.z, EL.z, tau)); o.x += tR * cRx + tL * cLx; o.z += tR * cRz + tL * cLz; o.y = axGround(o.x, o.z);
      if (tR > 0 || tL > 0) o.y = Math.max(o.y, (tR > 0 && tL > 0 ? lerp(gR, gL, sstep(sL, sR, tau)) : tR > 0 ? gR : gL) + hR * Math.pow(tR, PW) + hL * Math.pow(tL, PW));
      if (!i && rv < 1) o.lerp(axAttach(tau, _xs), 1 - rv); put(i, NL + 2 + m);
    }
  }
  st.geo.attributes.position.needsUpdate = true; st.geo.computeVertexNormals();
}
// A strip of the wall's peritoneum that stands off the wall, as it lies at rest: each place on it takes the wall's
// colour there and the fat and vessels under it, and keeps them, with its place, wherever it is carried. over(j), if
// given, says how nearly row j of it lies over a ligament (0 to 1): there it is on stretch, paler, the ligament showing
// through it, and with less fat under it.
function axRestHere(st, over) {
  const g = st.geo, P = st.pos, C = g.attributes.color, F = g.attributes.fat, V = g.attributes.ves, c = [1, 1, 1];
  g.attributes.rest.array.set(P); g.attributes.restN.array.set(g.attributes.normal.array); g.attributes.rest.needsUpdate = g.attributes.restN.needsUpdate = true;
  for (let i = 0; i < F.count; i++) {
    const p = _x1.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), s = p.x < 0 ? -1 : 1, th = wallTh(p, s), m = over ? over((i / st.ns) | 0) : 0; AXW.col(th, p.z, s, c);
    C.array[i * 3] = c[0] * (1 + 0.06 * m); C.array[i * 3 + 1] = c[1] * (1 + 0.2 * m); C.array[i * 3 + 2] = c[2] * (1 + 0.18 * m); F.array[i] = AXW.fat(p, th, p.z) * (1 - 0.7 * m); V.array[i] = vesAt(p);
  }
  C.needsUpdate = true; F.needsUpdate = true; V.needsUpdate = true; st.skin = Float32Array.from(C.array);
}
// Lay the sheet and the skirts out at rest, and settle what each part of the sheet is fixed to.
function axLayBehind() {
  const R = AXF.rest, L = AX.lay, { NS, NL, NM, NT, CAP } = FOLD, c = AX.bowel.c, fn = axBowel(0, 0), E = { R: null, L: null }, w = { R: 0, L: 0 }, g = { R: 0, L: 0 };
  poseMat(NEUTRAL, R.VM); R.VMi.copy(R.VM).invert(); for (const k of ['R', 'L']) uslCourse(axS(k), R.VM, R.usl[k]);
  for (let i = 0; i < 7; i++) fn(i, c[i].copy(RECT.ctrl[i])); spline(c, R.bowel);
  AF = R;
  const near = (x, z) => { const N = axNearBowel(x, z); N[1] = 1 - sstep(1, 2.5, N[1] / rectR(N[0] / (R.bowel.length - 1))); return N; }; // on the bowel, and beside it, the peritoneum goes with the bowel: less and less out to two and a half times its radius from its middle
  for (let i = 0; i < NS; i++) {
    const sx = i / (NS - 1), far = sstep(0.7, 0.95, sx); axFoldAt('R', sx); axFoldAt('L', sx); // far: toward its far end the ligament comes down to the wall, and the ridge is low and wide there
    for (const k of ['R', 'L']) {
      const f = FS[k], C = f.C, T = f.T, l = Math.hypot(T.x, T.z) || 1, s = axS(k), O = FS[k === 'R' ? 'L' : 'R'].C, mx = O.x - C.x, mz = O.z - C.z, ml = Math.hypot(mx, mz) || 1;
      // on stretch it sweeps out about as far as the ligament stands high, less beside the cervix: laterally square to the ligament, medially toward the other ligament
      const wl = clamp(0.9 * (C.y - axDrop(C, _x3).y), lerp(0.3, 0.75, far), 2.8) * lerp(0.35, 1, sstep(0, 0.35, sx)); axDrop(_x2.set(C.x + (T.z / l) * s * wl, C.y, C.z - (T.x / l) * s * wl), L.lat[k][i]);
      g[k] = axGround(C.x, C.z); w[k] = clamp(FOLD.SWEEP * (C.y - g[k]), lerp(0.5, 0.75, far), 3.2) * lerp(FOLD.NECK, 1, sstep(0, 0.35, sx));
      f.A.set(C.x + (mx / ml) * w[k], 0, C.z + (mz / ml) * w[k]); f.A.y = axGround(f.A.x, f.A.z); E[k] = axFoldCap(f, -1, axFoldTan(f, f.A, -1, FOLD.P), L.E0[k][i]);
    }
    // Where each side's part of it is down: that far out, or nearer where a sheet that left its ligament for the other,
    // coming down at the slope that would bring it to the floor that far out, first meets what lies under it: the bowel's
    // flank, if the bowel lies beside the ligament. If it reaches the other ligament first, it is not down at all.
    const span = Math.hypot(E.L.x - E.R.x, E.L.z - E.R.z) || 1;
    for (const k of ['R', 'L']) {
      const a = E[k], b = E[k === 'R' ? 'L' : 'R'], slope = (a.y - g[k]) / w[k]; let d = Math.min(span, w[k]);
      for (let q = 1; q < 40 && (q * span) / 40 < d; q++) { const t = q / 40; if (axGround(lerp(a.x, b.x, t), lerp(a.z, b.z, t)) >= a.y - slope * t * span) { d = t * span; break; } }
      const sk = clamp(d / span, 0.04, 1), p = L.med[k][i].lerpVectors(a, b, sk), N = near(p.x, p.z); L.s[k][i] = k === 'R' ? sk : 1 - sk; L.mb[k][i] = N[0]; L.mw[k][i] = N[1];
    }
    for (let m = 0; m < NM; m++) { const tau = m / (NM - 1), N = near(lerp(E.R.x, E.L.x, tau), lerp(E.R.z, E.L.z, tau)); L.bi[i * NM + m] = N[0]; L.bw[i * NM + m] = N[1]; }
  }
  axSheet(0, 0, 0); axRestHere(AX.cds, j => { const t = Math.min(j, NT - 1 - j); return t <= NL ? ((NL - t) / NL < CAP ? 0.5 + 0.5 * Math.cos((Math.PI * (NL - t)) / (NL * CAP)) : 0) : t === NL + 1 ? 0.5 : 0; });
  for (const k of ['R', 'L']) { AX.skirt[k].update(axSkirt(k, axRest(k), 0)); axRestHere(AX.skirt[k]); }
  AF = AXF.live; AX.laid = true; AX.cds.lies = null;
}
// How high the peritoneum behind the cervix stands over each column of the floor that the blood pool is fitted to
// (PF): the sheet of the cul-de-sac, and the skirts while they are whole. Blood lies on them.
function axOver() {
  const { X0, Z0, D, NX, NZ } = PF, out = AX.over || (AX.over = new Float32Array(NX * NZ)); out.fill(-99);
  for (const st of [AX.cds, AX.skirt.R, AX.skirt.L]) {
    if (!st.mesh.visible) continue; const P = st.pos, ix = st.geo.index.array;
    for (let f = 0; f < ix.length; f += 3) {
      const a = ix[f] * 3, b = ix[f + 1] * 3, c = ix[f + 2] * 3, ax = P[a], az = P[a + 2], bx = P[b], bz = P[b + 2], cx = P[c], cz = P[c + 2], det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(det) < 1e-6) continue; // on edge, seen from above
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - X0) / D)), i1 = Math.min(NX - 1, Math.floor((Math.max(ax, bx, cx) - X0) / D)), j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - Z0) / D)), j1 = Math.min(NZ - 1, Math.floor((Math.max(az, bz, cz) - Z0) / D));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = X0 + i * D, z = Z0 + j * D, u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
        const y = u * P[a + 1] + v * P[b + 1] + w * P[c + 1]; if (y > out[j * NX + i]) out[j * NX + i] = y;
      }
    }
  }
  return out;
}
const _near = [0, 0];
function axNearUsl(k, p) { // the place on a uterosacral ligament nearest to p in plan: how far along it, and how far off
  const A = AF.usl[k]; let bs = 0, bd = 1e9;
  for (let i = 0; i < A.length - 1; i++) { const ax = A[i].x, az = A[i].z, ex = A[i + 1].x - ax, ez = A[i + 1].z - az, t = clamp(((p.x - ax) * ex + (p.z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), d = Math.hypot(p.x - ax - t * ex, p.z - az - t * ez); if (d < bd) { bd = d; bs = (i + t) / (A.length - 1); } }
  _near[0] = bs; _near[1] = bd; return _near;
}
// A place on side k's skirt: a along the leaf's foot, v from the foot (0) down to where the skirt ends. G: the ligaments
// the leaf hangs from; cut: how far the leaf has been opened down to the ligament (0 to 1). From the leaf's foot down:
// where the foot stands over the ligament the skirt comes down onto the ligament; as the foot draws away from it the
// skirt's lower edge runs down the ridge's lateral side, and then out along the floor to under the foot itself.
function axSkirt(k, G, cut) {
  const land = AX.land[k];
  return (a, v, o) => {
    const u = 0.8 * lerp(cut, 1, a), to = land[Math.round(a * 21)]; postLeafPt(G, u, 1, o); if (!v) return;
    if (v < 0.21) { // the first row below the foot: where this column comes down, kept for the rows below it
      const N = axNearUsl(k, o), sx = N[0] * sstep(0, 0.08, u), off = N[1], t = sstep(0.5, 1.4, off);
      axFoldLand(k, sx, o, t, to); if (t >= 1) axDrop(to.lerp(o, sstep(1.4, 3, off)), to);
      to.lerp(axDrop(o, _xs), sstep(0.8, 1, a)); // at its outer end, where the leaf's foot has come to the wall, it comes straight down to the wall under the foot: nothing that lies under the leaf shows below its edge
    }
    const y = lerp(o.y, to.y, 1 - Math.pow(1 - v, 1.7)); o.lerp(to, v); o.y = Math.min(o.y, y); // hollow, as the sheet is where it leaves a ligament: it flattens into the trough
  };
}
function axBehind() {
  if (!AX.laid) axLayBehind();
  const st = AX.cds, bR = sstep(0.05, 0.6, AX.win.R.g), bL = sstep(0.05, 0.6, AX.win.L.g), A = AN.side.R.uslArr, B = AN.side.L.uslArr, R = AN.rectumArr;
  const lies = 1.1 * A[0].x + 2.3 * A[0].y + 3.7 * A[0].z + 5.1 * A[8].x + 7.3 * A[8].y + 11.9 * A[16].y + 1.3 * B[0].x + 2.9 * B[0].y + 4.1 * B[0].z + 5.9 * B[8].x + 7.9 * B[8].y + 12.7 * B[16].y + 13.1 * R[12].x + 17.3 * R[12].y + 19.7 * R[20].x + R[20].y + 23.3 * R[2].y + 41.3 * R[30].x + 29 * bR + 31 * bL + 37 * AX.rvP;
  if (st.lies !== lies) { st.lies = lies; axSheet(bR, bL, easeIO(AX.rvP)); } // laid again only when a ligament, the bowel or a window has moved
  for (const k of ['R', 'L']) {
    // With the sidewall opened the skirt is out of the way, as the leaf is. And it is the foot of the posterior leaf: an incision
    // that opens the leaf down to the ligament opens it too, and it draws back to the sidewall with the leaf's cut edge.
    const sk = AX.skirt[k], cut = sstep(0.8, 1, S.side[k].postP); sk.mesh.visible = AX.win[k].g <= 0.35 && cut < 0.99; if (!sk.mesh.visible) continue;
    sk.update(axSkirt(k, latG(k), cut)); sk.col.set(sk.skin); // the strip's own update has written its colour over: what it has at rest is put back
  }
}

// Lateral to the ovary the roof of the broad ligament is the peritoneum of the sidewall triangle. Its lateral fifth lies on
// the wall, over the external iliac vein, and that is its attachment: it stays where it is with the uterus in the middle
// (axRest), however the uterus is held and whatever has been divided. Medial to that the leaf is the sheet between the
// round ligament in front and the infundibulopelvic ligament behind, brought down to the attachment in a straight line,
// so that it stretches without a shoulder. This is asked for each place on the lateral roof as it is drawn: G is the
// ligaments it hangs between, u0 where its medial edge is on this row, and o the place on the plain sheet, which is moved.
function axRoof(sd, G, u0, u, v, o) {
  const on = u >= 0.8, ua = on ? u : 0.8, w = Math.pow(Math.sin(Math.PI * v), 0.6) * (on ? 1 : (u - u0) / (0.8 - u0)); if (!(w > 0)) return;
  const G0 = axRest(sd.name); stripPt(G0.round, ua, G0.ridge, ua, v, 0.3, _x2); axPt([wallTh(_x2, sd.s), _x2.z, -0.1], sd.s, _x1); // the place on the wall
  o.addScaledVector(_x1.sub(on ? o : stripPt(G.round, ua, G.ridge, ua, v, 0.3, _x3)), w);
}
// ---------- showing it ----------
function axDress(on) {
  if (!on && !AX.made) return; if (!AX.made) { AX.made = true; axMakeWall(); axMakeBehind(); }
  AX.on = on; AX.rest = {}; AX.laid = false; // rest: see axRest; laid: see axLayBehind. Both are worked out again for the case that is shown
  axShown(AX.picks, on);
  wallCords(!on, k => AX.c[k].ur.A); for (const k of ['R', 'L']) { SIDEK[axS(k)].ipTo = on ? AX.ipTo[k] : null; if (!on) for (const p of ['antL', 'roofL', 'postL']) AN.side[k].st[p].mesh.visible = true; }
  for (const k in AX.win) AX.win[k].g = AX.win[k].goal = 0; axWindows(); AX.sig = AX.sigP = AX.rv = AX.rvP = 0; if (AX.sigKey) { AX.sigKey = ''; setRectum(); } // each case begins with the peritoneum whole and the bowel where it lies, whichever case was left
  AX.dirty = true;
}
// A side's ligaments as they lie with the uterus in the middle and nothing held: worked out when first wanted, and kept while the case is shown.
const axRest = k => AX.rest[k] || (AX.rest[k] = new SideGeom(AN.side[k].s).compute(poseMat(NEUTRAL, new THREE.Matrix4()), null, null));
// The rectosigmoid's course in this case, as what setRectum is given. It lies over the left brim, on the vessels and the ureter;
// q: how far it is taken toward the midline; r: how far it is let down behind an opened rectovaginal space.
const axBowel = (q, r) => (i, p) => {
  const b = [0, 0, 0.25, 0.8, 1, 1, 0.8][i], m = [0, 0, 0, 0, 0.9, 2.4, 2.4][i]; if (m) { p.x += m; p.y = scFloor(p.x, p.z, 1.25, _x1).y; }
  if (b && q > 0) { p.x += 4.6 * b * q; p.y = lerp(p.y, scFloor(p.x, p.z, 1.2, _x1).y, Math.min(1, b * q)); } if (i < 2) { p.y -= 0.7 * r; p.z -= 0.3 * r; }
};
function axPelvis(dt, time) {
  AX.vgInv.copy(VG.M).invert(); axPouchFit();
  let moved = AX.dirty; AX.dirty = false;
  for (const k in AX.win) { const w = AX.win[k], g = w.g; w.g = Math.abs(w.goal - w.g) < 0.002 ? w.goal : damp(w.g, w.goal, 2.6, dt); if (w.g !== g) moved = true; }
  if (moved) axWindows();
  const pre = AX.win.pre.g > 0.001;
  for (const k of ['R', 'L']) {
    const C = AX.c[k], sd = AN.side[k], open = AX.win[k].g > 0.35, s = axS(k);
    // with the sidewall opened, the lateral halves of the broad ligament's leaves are out of the way
    for (const p of ['antL', 'roofL', 'postL']) sd.st[p].mesh.visible = !open;
    if (open || S.flap > 0.05) sd.st.areolar.mesh.visible = false;
    AX.shell[k].visible = AX.win[k].g > 0.001 || pre;
    sd.t.ip.mesh.visible = !open; C.ovl.t.on = open; if (open) for (let i = 0; i < 17; i++) sampleArr(sd.cur.ridge, lerp(0.57, 1, i / 16), C.ovl.A[i]);
    const hg = C.hgn; for (let i = 0; i < 3; i++) { const p = sampleArr(sd.uslArr, 0.96 - 0.23 * i, hg.cp[5 + i]); p.x += (0.3 - 0.02 * i) * s; p.y -= 0.42 + 0.06 * i; } spline(hg.cp, hg.A); // the nerve's lower end lies on the lateral side of the uterosacral ligament, deep to it: under the ridge's lateral slope, and in the wall where the ligament has sunk into it
    // The deep uterine vein, under the uterine artery in the cardinal ligament, and the superior vesical artery, under the
    // anterior leaf, are the tour's to show: a case that only points at things has them. An operation, which opens the
    // leaves they lie under, shows its own uterine vessels and cardinal ligament there and does not draw these. The vein
    // lies between the posterior leaf's foot and the wall, where the trough beside the uterosacral fold would leave a few
    // millimetres of it in view below the leaf's edge: like the ovarian vessels it is drawn once its sidewall is opened.
    const dv = C.duv, cp = dv.cp || (dv.cp = vecArr(4)); C.sva.t.on = !!CASE.pointer; dv.t.on = C.sva.t.on && open; // its medial end goes with the uterus
    cp[0].copy(dv.pts[0]).applyMatrix4(UT.M); cp[1].copy(dv.pts[1]); axPt(dv.pts[2], dv.s, cp[2]); axPt(dv.pts[3], dv.s, cp[3]); spline(cp, dv.A);
    const wb = AX.web[k], G = sd.cur; wb.mesh.visible = open; // the ureter passes through it, under the artery and over the vein
    if (open) wb.update((sx, v, o, c) => { sampleArr(G.ua, lerp(0.03, 1, sx), o); o.y -= 0.1; o.lerp(sampleArr(dv.A, lerp(0.02, 1, sx), _x1), v); const e = 1 - 0.2 * Math.sin(Math.PI * v); c[0] = e; c[1] = 0.92 * e; c[2] = 0.9 * e; });
    if (moved) { const um = C.umb, e = easeIO(AX.win[k].g); for (let i = 0; i < um.A.length; i++) um.A[i].lerpVectors(um.A0[i], um.A1[i], e); }
    { const sv = C.sva, b = AN.bladder.position; sampleArr(C.umb.A, 0.2, sv.cp[0]); sv.cp[3].set(b.x + 2.95 * s, b.y + 0.35, b.z + 0.45); sv.cp[4].set(b.x + 2.6 * s, b.y + 0.75, b.z + 0.7); sv.cp[1].lerpVectors(sv.cp[0], sv.cp[3], 0.35); sv.cp[1].y += 0.2; sv.cp[2].lerpVectors(sv.cp[0], sv.cp[3], 0.72); sv.cp[2].y += 0.15; spline(sv.cp, sv.A); } // it goes with the umbilical artery at one end and the bladder at the other
    for (const id in C) { const c = C[id]; if (moved || c.pulse || c.beat || c.live) axDraw(c, time); }
  }
  axBehind();
  if (POOL.visible) { const key = [VG.pose.yaw, VG.pose.pitch, VG.pose.push].map(v => v.toFixed(2)).join() + AX.skirt.R.mesh.visible + AX.skirt.L.mesh.visible + AX.sigKey; if (key !== AX.poolKey) { AX.poolKey = key; PF.cols = null; } } // the folds have moved: the floor that blood lies on is fitted again
  // the sigmoid: swept toward the midline when the left sidewall is to be seen. The rectum: dropped back off the vagina
  // when the rectovaginal space is opened, which is drawn as the sacrocolpopexy draws it, as the bared vaginal wall.
  // With the uterus in the middle the sigmoid lies over the left brim and covers the top of the left infundibulopelvic ligament,
  // as it does in life. Where the left ovary is carried toward the midline, as when the uterus is held to the right, the ligament
  // is drawn across the pelvis and would pass through the bowel. So the sigmoid gives way toward the midline: the further the
  // ovary is carried the more, and from a centimetre on by just what leaves it clear of the ovary and of the whole ligament.
  // And it is drawn aside with the left ovary when that is lifted off the sidewall to look for the ureter under it.
  const ask = Math.max(AX.sig, 0.6 * easeIO(S.side.L.ovLift)); let give = ask; { const G = latG('L'), far = sstep(0, 1, G.ovC.x - axRest('L').ovC.x), c = AX.bowel.c, A = AX.bowel.a, clear = (p, r) => { let d = 1e9; for (let i = 0; i < 63; i++) { const e = _x2.subVectors(A[i + 1], A[i]), t = clamp(_x3.subVectors(p, A[i]).dot(e) / e.lengthSq(), 0, 1); d = Math.min(d, _x3.copy(A[i]).addScaledVector(e, t).distanceTo(p) - rectR((i + t) / 63)); } return d > r; };
    if (far > 0) { let g = ask; for (; g < 1.35; g += 0.05) { const fn = axBowel(g, 0); for (let i = 0; i < 7; i++) fn(i, c[i].copy(RECT.ctrl[i])); spline(c, A); let ok = clear(G.ovC, 1.1); for (let i = 18; ok && i < NS; i += 2) ok = clear(G.ridge[i], 0.4); if (ok) break; } give = lerp(ask, Math.min(g, 1.35), far); } }
  AX.sigP = damp(AX.sigP, give, give > ask ? 8 : 3, dt); AX.rvP = damp(AX.rvP, AX.rv, 3, dt); const key = AX.sigP.toFixed(3) + '/' + AX.rvP.toFixed(3);
  if (key !== AX.sigKey) { AX.sigKey = key; setRectum(axBowel(AX.sigP, AX.rvP), axUnderMeso); }
}
