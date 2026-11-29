// ---------- findings: fibroids, by FIGO type ----------
// Pathology that can be added to the shared pelvis. So far there is one finding and one case that shows it: the anatomy
// case's tour can add uterine fibroids, one for each type of the FIGO leiomyoma subclassification (types 0 to 8 and the
// hybrid 2-5; Munro et al. 2011, revised 2018). A fibroid is a ball in the uterus's own frame. One that distorts the
// serosa (types 5, 6 and 7, the cervical type 8 and the hybrid) also has a cover, which is what the scope sees: serosa
// and a little wall stretched over it and run into the uterus's own surface. The others lie wholly in the wall or the
// cavity and show nothing at laparoscopy: for them the uterus is made translucent (AX.thru) and its cavity is drawn
// inside it. The uterus's own mesh is not changed.
const FIB = { on: false, g: 0, K: 0.24, by: {}, skin: [UT.mesh], cavity: null, glass: wet({ map: TEX.uterus, tri: { k: 0.2, n: 0.3, m: 1 }, bs: 0.6, transparent: true, side: THREE.DoubleSide }) }; // g: how far the uterus is seen through; K: the width of the fillet where a cover meets the uterus; skin: what turns translucent
const _f1 = new V3(), _f2 = new V3(), _f3 = new V3(), _f4 = new V3(), _f5 = new V3();

// ---------- the uterus as a solid ----------
// How far outside the uterus's own surface a place in its frame lies (negative: inside): utSurf turned round. Its
// gradient points out of the uterus, and dividing by the gradient's length makes it a distance, near enough.
function utOut(x, y, z) {
  if (y > 8.6) return Math.hypot(x, y - 8.6, z);
  const ap = utAP(y), s = Math.abs(Math.sin(Math.atan2(x, z / ap))), horn = 1 + 0.1 * Math.exp(-Math.pow((y - 7.3) / 0.8, 2)) * s * s * s;
  return Math.hypot(x / horn, z / ap) - utR(y);
}
function utGrad(p, out) { const e = 0.02, f = utOut(p.x, p.y, p.z); return out.set(utOut(p.x + e, p.y, p.z) - f, utOut(p.x, p.y + e, p.z) - f, utOut(p.x, p.y, p.z + e) - f).divideScalar(e); }
const utFar = p => utOut(p.x, p.y, p.z) / Math.max(0.35, utGrad(p, _f4).length());
// The cavity: a flat pouch in the coronal plane, an inverted triangle from the internal os to under the fundus, with the
// canal below it. cavW: its half-width at y; CAV.T: half its depth from front to back; cavTop: its roof at x.
const CAV = { Y0: 0.3, OS: 3.3, Y1: 7.2, RISE: 0.22, W: 1.75, T: 0.2 };
const cavW = y => (y <= CAV.OS ? 0.16 : y <= CAV.Y1 ? 0.16 + (CAV.W - 0.16) * Math.pow((y - CAV.OS) / (CAV.Y1 - CAV.OS), 1.3) : CAV.W * Math.sqrt(Math.max(0, 1 - Math.pow((y - CAV.Y1) / CAV.RISE, 2))));
const cavTop = x => CAV.Y1 + CAV.RISE * Math.sqrt(Math.max(0, 1 - (x * x) / (CAV.W * CAV.W)));
const cavT = y => (y <= CAV.OS ? 0.12 : CAV.T);

// ---------- the ten fibroids ----------
// Each: t its FIGO type; tip: what its box on the start sheet says of it; R its radius. Where it lies is given either as
// C, its centre in the uterus's frame, or as on: [phi, y, d], the place on the serosa that its axis passes through
// (degrees round the uterus from the back toward the patient's right, cm up from the cervix) and how far under the
// serosa its centre lies (negative: outside it). e: how thick its cover is; stalk: [length, radius] of a pedunculated
// one's stalk. pose: how the uterus is held to show it; d: from how far; thru: it does not show at the surface, so its
// stop begins with the uterus seen through. f: what it is, how it looks at laparoscopy, what it distorts or hides;
// w: what it changes for the surgeon. The sources for the text are in the README.
const FB_FRONT = { pitch: -0.28 }, FB_BACK = { pitch: 0.95 }, FB_SEEN = ' The uterus is seen through here, from ', FB_P = '; P shows the surface as the scope sees it.';
const FIGO = [
  { t: '0', tip: 'Submucosal: pedunculated, wholly within the cavity', R: 0.42, C: V(0.1, 6.75, 0), stalk: [0.25, 0.04], pose: FB_FRONT, d: 9.5, thru: 1,
    f: ['Submucosal and pedunculated: it lies wholly within the cavity, on a stalk no wider than a tenth of its own diameter.', 'Nothing of it shows at laparoscopy.' + FB_SEEN + 'in front' + FB_P, 'It distorts the cavity and nothing else.'],
    w: 'Types 0 to 2 bulge into the cavity. Submucosal fibroids are the ones tied to heavy bleeding and to lower implantation and pregnancy rates, and removing them appears to help. A type 0 is removed hysteroscopically, not from the abdomen.' },
  { t: '1', tip: 'Submucosal: less than half of it in the wall', R: 0.55, C: V(-0.74, 5.6, 0), pose: FB_FRONT, d: 9.5, thru: 1,
    f: ['Submucosal, with less than half of its diameter in the wall: most of it stands in the cavity.', 'It does not reach the serosa, so the scope sees a normal uterus.' + FB_SEEN + 'in front' + FB_P, 'The part in the wall is what makes it harder to resect than a type 0.'],
    w: 'A hysteroscopic myomectomy. The deeper a submucosal fibroid sits in the wall, the more hysteroscopic skill it asks for, so whether it is a 0, a 1 or a 2 changes the plan.' },
  { t: '2', tip: 'Submucosal: at least half of it in the wall', R: 0.65, C: V(1.435, 6.2, 0), pose: FB_FRONT, d: 9.5, thru: 1,
    f: ['Submucosal, with at least half of its diameter in the wall.', 'Still nothing at the serosa.' + FB_SEEN + 'in front' + FB_P, 'It is told from a type 3 at hysteroscopy, with the cavity distended as little as possible: a type 2 bulges into it.'],
    w: 'Hysteroscopic if it is small. A large one, over about 3 to 5 cm, may need the abdominal route, and then the cavity is likely to be opened. When four fibroid specialists read the same MRI, all four agreed on the type of only 6 fibroids in 42: look at the images yourself.' },
  { t: '3', tip: 'In the wall, in contact with the endometrium', R: 0.4, C: V(-0.55, 7.83, -0.15), pose: FB_FRONT, d: 9.5, thru: 1,
    f: ['Wholly in the wall, but in contact with the endometrium. Since 2018 FIGO has counted it with the submucosal types.', 'It distorts neither the cavity nor the serosa.' + FB_SEEN + 'in front' + FB_P, 'This one is in the wall of the fundus, against the roof of the cavity.'],
    w: 'How to manage a type 3 in a woman who wants a pregnancy is not settled. Taken from the abdomen, its bed ends on the endometrium: expect to see the lining of the cavity, and try not to open it.' },
  { t: '4', tip: 'Intramural: wholly within the wall', R: 0.45, C: V(-0.1, 4.6, 0.77), pose: FB_BACK, d: 9.5, thru: 1,
    f: ['Intramural: wholly within the myometrium, reaching neither the endometrium nor the serosa.', 'By FIGO\'s definition it does not distort the serosa, so there is nothing to see: it is found from the imaging, not by eye.' + FB_SEEN + 'behind' + FB_P, 'Once a fibroid lifts the serosa it is a type 5.'],
    w: 'Types 4 to 7 need an abdominal approach. This one has to be found before it can be removed, so the incision is planned from the imaging. Intramural fibroids appear to lower fertility, but whether removing them restores it is unclear.' },
  { t: '5', tip: 'Subserosal: at least half of it in the wall', R: 0.9, on: [-20, 7.8, 0.3], e: 0.1, pose: { pitch: 0.8 }, d: 9.5, thru: 0,
    f: ['Subserosal, with at least half of its diameter still in the wall.', 'A broad, smooth dome on the uterus, paler and firmer than the myometrium round it, with vessels spread over it. This one is on the back of the fundus, toward the patient\'s left.', 'What shows is the smaller part of it. P sees through the uterus to the rest.'],
    w: 'The usual fibroid of a laparoscopic myomectomy. The incision goes through serosa and a layer of myometrium to reach the plane round the fibroid, and the bed is closed in layers so that no dead space is left.' },
  { t: '6', tip: 'Subserosal: less than half of it in the wall', R: 0.9, on: [30, 5.9, -0.3], e: 0.1, pose: FB_BACK, d: 9.5, thru: 0,
    f: ['Subserosal, with less than half of its diameter in the wall.', 'It stands well clear of the uterus on a broad base. This one is on the back wall, toward the patient\'s right.', 'Its bed is shallow. P sees through the uterus to show how little of it is in the wall.'],
    w: 'Subserosal fibroids do not appear to affect fertility, and removing them does not improve it: they are removed for bulk, pressure or pain. Telling a 6 from a 7 matters, because a broad base leaves a bed to close and a stalk does not.' },
  { t: '7', tip: 'Subserosal: pedunculated', R: 0.7, on: [60, 8.4, 0], e: 0.1, stalk: [0.8, 0.07], pose: {}, d: 12.5, thru: 0,
    f: ['Subserosal and pedunculated: joined to the uterus by a stalk no wider than a tenth of its diameter.', 'A smooth ball that swings on its stalk as the uterus is moved and lies where gravity takes it. This one hangs from the fundus, toward the patient\'s right.', 'Trace the stalk to the uterus: seen away from it, a pedunculated fibroid can be taken for an adnexal mass.'],
    w: 'Its blood supply is in the stalk. The stalk is sealed and divided, and there is no bed in the myometrium to repair. It can twist on its stalk, which is rare and is an emergency.' },
  { t: '8', tip: 'Other: here, in the cervix', R: 0.95, on: [0, 1.55, 0.2], e: 0.12, pose: FB_BACK, d: 10, thru: 0,
    f: ['Other: a fibroid that is not in the wall of the body of the uterus. FIGO names the cervix, the round and broad ligaments, and parasitic fibroids on other organs.', 'This one is in the back of the cervix: a firm dome in the cul-de-sac, between the uterosacral ligaments.', 'A cervical fibroid crowds what lies round the cervix: the uterine vessels and the ureter lie against it, and the ureter may be pushed off its usual course.'],
    w: 'Cervical and broad-ligament fibroids lie against the uterine vessels and the ureter. Find the ureter and move it laterally before removing one, or before a hysterectomy: in one report of three large cervical fibroids, all three needed ureterolysis. Parasitic fibroids have followed about 0.1 to 1% of laparoscopic morcellations.' },
  { t: '2-5', tip: 'Hybrid: in contact with both the endometrium and the serosa', R: 1.0, on: [165, 5.0, 0.45], e: 0.1, pose: FB_FRONT, d: 9.5, thru: 0,
    f: ['Hybrid: it touches both the endometrium and the serosa. Two numbers are given, the relation to the endometrium first: this one is a type 2 within and a type 5 without, with less than half of its diameter in either cavity.', 'From the abdomen it looks like any type 5: here, a dome on the front wall. P sees through the uterus to its deep pole, in the cavity.', 'The wall is replaced through its whole thickness.'],
    w: 'Removing it from the abdomen opens the cavity, or comes within a membrane of it. An opened cavity raises the risk of adhesions inside the uterus: dissect the base gently, keep the sutures out of the cavity, and close the wall in layers.' }
];
const fibOn = () => (AX.mode === 'tour' && AX.path.includes('fib') ? FIGO.filter(f => AX.figo.includes(f.t)) : []); // the ones added to the pelvis in hand

// ---------- drawing them ----------
// The cover of a fibroid that lifts the serosa: the smooth union of a ball (the fibroid and what covers it) with the
// uterus, as seen from the fibroid's centre, down to where it has become the uterus's own surface. (th, ph): how far
// round from the summit, and the bearing.
function fibCover(f) {
  const Rs = f.R + f.e, K = FIB.K, C = f.C, A = f.N, T1 = new V3(1, 0, 0), T2 = new V3(), d = new V3(), q = new V3(), nu = 44, nv = 22, rim = [];
  T1.addScaledVector(A, -A.x); if (T1.lengthSq() < 0.05) T1.set(0, 0, 1).addScaledVector(A, -A.z); T1.normalize(); T2.crossVectors(A, T1);
  const dir = (th, ph) => d.copy(A).multiplyScalar(Math.cos(th)).addScaledVector(T1, Math.sin(th) * Math.cos(ph)).addScaledVector(T2, Math.sin(th) * Math.sin(ph));
  const far = r => utFar(q.copy(C).addScaledVector(d, r)), smin = (a, b) => { const h = Math.max(K - Math.abs(a - b), 0) / K; return Math.min(a, b) - (h * h * K) / 4; };
  for (let i = 0; i <= nu; i++) { let lo = 0, hi = Math.PI; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; dir(m, (i / nu) * TAU); if (far(Rs + K) >= 0) lo = m; else hi = m; } rim.push(lo); } // where, at each bearing, the cover has run into the uterus
  return paramSurface(nu, nv, (u, v, p, c) => {
    dir(v * rim[Math.round(u * nu)], u * TAU); let lo = 0, hi = Rs + K;
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (smin(m - Rs, far(m)) < 0) lo = m; else hi = m; }
    p.copy(C).addScaledVector(d, hi); const w = sstep(0.03, 0.55 * f.R, utFar(p)), k = 1 + 0.035 * (fbm3(p.x * 0.55 + 3, p.y * 0.55, p.z * 0.55 + 7, 3) - 0.5); // paler over the fibroid; and the same slight unevenness as the uterus's own surface, so that the two meet
    p.x *= k; p.z *= k; c[0] = 1 + 0.16 * w; c[1] = 1 + 0.5 * w; c[2] = 1 + 0.44 * w;
  }, { closedU: true, su: 3, sv: 2, flip: true });
}
const fibBall = (R, seed) => paramSurface(30, 20, (u, v, p) => { const th = v * Math.PI, ph = u * TAU, x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph), r = R * (1 + 0.05 * (fbm3(x * 1.7 + seed, y * 1.7, z * 1.7, 2) - 0.5)); p.set(r * x, r * y, r * z); }, { closedU: true, su: 2, sv: 1 });
function fibMesh(f, geo, mat, pick) { // pick: the scope can point at it
  const m = new THREE.Mesh(geo, mat);
  if (pick) { axReg(m, 'figo', null, { figo: f.t }); FIB.skin.push(m); f.out.push(m); } else { m.visible = false; f.inn.push(m); }
  UT.g.add(m); return m;
}
(function () {
  for (const f of FIGO) {
    FIB.by[f.t] = f; f.out = []; f.inn = []; f.e = f.e || 0; f.n = 'Fibroid, FIGO type ' + f.t.replace('-', '–');
    if (f.on) { // from its place on the serosa
      f.S = utSurf(f.on[0], f.on[1], 0, new V3()); f.N = utGrad(f.S, new V3()).normalize();
      f.C = f.S.clone().addScaledVector(f.N, f.stalk ? f.stalk[0] + f.R + f.e : -f.on[2]);
    }
    f.top = f.N ? f.C.clone().addScaledVector(f.N, f.R + f.e) : f.C.clone(); // where it is marked: its summit, or its centre if it is out of sight
    const ball = fibMesh(f, fibBall(f.R, f.R * 31), MAT.fibroid, false); ball.position.copy(f.C);
    if (f.stalk) { // a stalk: from the fundal wall down to a type 0, from the serosa out to a type 7
      const a = f.N ? f.S.clone().addScaledVector(f.N, -0.12) : V(f.C.x, f.C.y + f.R + f.stalk[0] + 0.05, f.C.z), b = f.N ? f.C.clone().addScaledVector(f.N, -0.85 * (f.R + f.e)) : V(f.C.x, f.C.y + 0.85 * f.R, f.C.z), r = f.stalk[1];
      const t = f.cord = new Tube(9, 10, f.N ? MAT.uterus : MAT.fibroid, 1, 1); f.ends = [a, b]; f.girth = u => r * (1 + 2.2 * Math.pow(1 - sstep(0, 0.42, u), 2) + 2.2 * Math.pow(sstep(0.58, 1, u), 2)); t.set(f.ends, 0, 1, f.girth, null); // it widens into what it joins at each end
      if (f.N) { axReg(t.mesh, 'figo', null, { figo: f.t }); FIB.skin.push(t.mesh); f.out.push(t.mesh); } else { t.mesh.visible = false; f.inn.push(t.mesh); }
      UT.g.add(t.mesh);
    }
    if (f.N) { f.lid = fibMesh(f, f.stalk ? fibBall(f.R + f.e, 7) : fibCover(f), MAT.uterus, true); if (f.stalk) { f.lid.position.copy(f.C); f.hang = ball; f.at = new V3(); } }
    f.ring = []; for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996; f.ring.push({ l: V(r * Math.cos(a), y, r * Math.sin(a)).multiplyScalar(f.R + f.e), w: new V3() }); } // points on it, from its centre, for its outline in the picture
    f.view = { g: f.C.clone().applyMatrix4(poseMat(Object.assign({ yaw: 0, pitch: PITCH0, push: 0 }, f.pose), new THREE.Matrix4())).toArray(), d: f.d, pose: f.pose, thru: f.thru };
    AXV['figo' + f.t] = () => f.view;
    // what the tour is given: a stop like any structure's, with a drawing of its own to go under the picture
    f.q = { id: 'figo' + f.t, n: f.n, g: 'Fibroids', t: 1, v: 'figo' + f.t, f: f.f, w: f.w, at: (k, o) => o.copy(f.top).applyMatrix4(UT.M), rim: true, area: () => f.ring.map(p => p.w.copy(p.l).add(f.C).applyMatrix4(UT.M)), hit: P => fibAt(P) === f,
      inset: (c, W, H) => fibSect(f, c, W, H), cap: '<b>The uterus in section.</b> Cut along its axis through this fibroid: wall, cavity (dark) and fibroid (pale, ringed). Others the cut passes through are faint.' };
  }
  // the lining of the cavity, seen only through the wall
  const g = paramSurface(28, 40, (u, v, p, c) => { const y = lerp(CAV.Y0, CAV.Y1 + CAV.RISE, Math.sin(v * Math.PI / 2)), a = u * TAU; p.set(cavW(y) * Math.sin(a), y, cavT(y) * Math.cos(a) * Math.min(1, 6 * (1 - v) + 0.1)); c[0] = 0.8; c[1] = 0.42; c[2] = 0.44; }, { closedU: true, su: 2, sv: 4 });
  FIB.cavity = new THREE.Mesh(g, MAT.wall); FIB.cavity.visible = false; UT.g.add(FIB.cavity);
})();
// Which fibroid a pick is on: its cover or its stalk; or, with the uterus seen through, the first one that the line of
// sight meets inside it.
function fibAt(P) {
  if (P.ent === 'figo') return FIB.by[P.mesh.userData.figo];
  if (P.ent !== 'uterus' || FIB.g < 0.5) return null;
  const d = _f1.subVectors(P.point, camera.position).normalize(); let best = null, bt = 1e9;
  for (const f of fibOn()) { const oc = _f2.copy(f.C).applyMatrix4(UT.M).sub(camera.position), b = oc.dot(d), h = f.R * f.R - (oc.lengthSq() - b * b); if (h > 0 && b - Math.sqrt(h) < bt) { bt = b - Math.sqrt(h); best = f; } }
  return best;
}
function fibLook() { // what is drawn of them now
  const on = FIB.on ? fibOn() : [], thru = FIB.g > 0;
  FIB.glass.opacity = lerp(1, 0.5, easeIO(FIB.g));
  for (const m of FIB.skin) { m.material = thru ? FIB.glass : MAT.uterus; m.castShadow = !thru; } // seen through, the wall throws no shadow on what is inside it
  for (const f of FIGO) { const v = on.includes(f); for (const m of f.out) m.visible = v; for (const m of f.inn) m.visible = v && thru; }
  FIB.cavity.visible = thru;
  if (FIB.on) for (const m of UT.cup) m.visible = !thru; // the manipulator's cup, round the cervix, would show through it
}
function fibShow(on) { FIB.on = on; if (!on) FIB.g = 0; for (const f of FIGO) if (f.hang) f.at.set(0, 0, 0); fibLook(); }
// A pedunculated fibroid hangs on its stalk. The patient lies head down, so it leans back and toward her head from where
// the stalk leaves the uterus; it rests on the uterus, keeps off the pelvic wall, and follows when the uterus is moved.
const FB_G = V(0, -0.87, 0.5).multiplyScalar(0.6);
function fibHang(f, dt) {
  const L = f.stalk[0] + f.R + f.e, Rs = f.R + f.e, base = _f1.copy(f.S).applyMatrix4(UT.M), c = _f2.copy(f.N).transformDirection(UT.M).multiplyScalar(0.4).add(FB_G).setLength(L).add(base), l = _f3;
  for (let i = 0; i < 2; i++) {
    const d = utFar(l.copy(c).applyMatrix4(UT.Minv)) - Rs - 0.03; if (d < 0) c.copy(l.addScaledVector(utGrad(l, _f5).normalize(), -d)).applyMatrix4(UT.M); // off the uterus
    const dy = c.y - BOWL_YC, r = bowlR(c.z, Math.max(0, dy / Math.hypot(c.x, dy))), t = Math.hypot(c.x / Math.max(0.5, r[0] - Rs), dy / Math.max(0.5, r[1] - Rs)); if (t > 1) { c.x /= t; c.y = BOWL_YC + dy / t; } // off the wall
    c.sub(base).setLength(L).add(base);
  }
  if (f.at.lengthSq() === 0) f.at.copy(c); else f.at.lerp(c, 1 - Math.exp(-7 * dt)); // it takes a moment to follow
  f.C.copy(f.at).applyMatrix4(UT.Minv); const u = _f5.subVectors(f.C, f.S).normalize();
  f.top.copy(f.C).addScaledVector(u, Rs); f.hang.position.copy(f.C); f.lid.position.copy(f.C); f.ends[1].copy(f.C).addScaledVector(u, -0.85 * Rs); f.cord.set(f.ends, 0, 1, f.girth, null);
}
function fibUpdate(dt) {
  if (FIB.on) for (const f of fibOn()) if (f.hang) fibHang(f, dt);
  const goal = S.running ? AX.thru : 0, g = FIB.g; if (g === goal) return;
  FIB.g = Math.abs(goal - g) < 0.004 ? goal : damp(g, goal, 5, dt); fibLook();
}

// ---------- the uterus in section ----------
// Under the picture at a fibroid's stop: the uterus cut along its axis through that fibroid's centre. A cut nearer the
// coronal plane is drawn with the patient's right on the right, one nearer the sagittal plane with her back on the right.
function fibSect(f, c, W, H) {
  let ph = Math.atan2(f.C.x, f.C.z), sx = Math.sin(ph), cz = Math.cos(ph); const cor = Math.abs(sx) >= Math.abs(cz);
  if (cor ? sx < 0 : cz < 0) { ph += Math.PI; sx = -sx; cz = -cz; }
  const U = p => p.x * sx + p.z * cz, uc = U(f.C), R = f.R + f.e, y0 = Math.min(2.4, f.C.y - R - 0.4), y1 = Math.max(9, f.C.y + R + 0.4), u0 = Math.min(-3.2, uc - R - 0.4), u1 = Math.max(3.2, uc + R + 0.4);
  const s = Math.min((W - 30) / (u1 - u0), (H - 8) / (y1 - y0)), X = u => W / 2 + (u - (u0 + u1) / 2) * s, Y = y => H / 2 - (y - (y0 + y1) / 2) * s;
  const ser = (y, sg) => { utSurf(ph / DEG + (sg < 0 ? 180 : 0), y, 0, _f1); return sg * Math.hypot(_f1.x, _f1.z); }, cav = y => 1 / Math.hypot(sx / Math.max(1e-6, cavW(y)), cz / cavT(y));
  const disc = (p, r, fill) => { c.beginPath(); c.arc(X(U(p)), Y(p.y), Math.max(1.5, r * s), 0, TAU); c.fillStyle = fill; c.fill(); };
  const wall = 'rgb(198,100,94)';
  c.fillStyle = wall; c.beginPath(); for (let i = 0; i <= 40; i++) { const y = lerp(Math.max(y0, 0), 8.6, i / 40), x = X(ser(y, -1)); if (i) c.lineTo(x, Y(y)); else c.moveTo(x, Y(y)); } for (let i = 40; i >= 0; i--) { const y = lerp(Math.max(y0, 0), 8.6, i / 40); c.lineTo(X(ser(y, 1)), Y(y)); } c.closePath(); c.fill();
  const on = fibOn();
  for (const o of on) if (o.N && Math.abs(o.C.x * cz - o.C.z * sx) < 0.5 * o.R) { // what covers a fibroid that lifts the serosa, and its stalk
    disc(o.C, o.R + o.e, wall);
    if (o.stalk) { c.strokeStyle = wall; c.lineWidth = Math.max(1.5, 2 * o.stalk[1] * s); c.beginPath(); c.moveTo(X(U(o.S)), Y(o.S.y)); c.lineTo(X(U(o.C)), Y(o.C.y)); c.stroke(); }
  }
  c.fillStyle = 'rgb(58,16,22)'; c.strokeStyle = 'rgba(244,168,160,0.9)'; c.lineWidth = 1; c.beginPath(); // the cavity, with its lining
  const ya = Math.max(y0, CAV.Y0), yb = CAV.Y1 + CAV.RISE; for (let i = 0; i <= 40; i++) { const y = lerp(ya, yb, i / 40), x = X(-cav(y)); if (i) c.lineTo(x, Y(y)); else c.moveTo(x, Y(y)); } for (let i = 40; i >= 0; i--) { const y = lerp(ya, yb, i / 40); c.lineTo(X(cav(y)), Y(y)); } c.closePath(); c.fill(); c.stroke();
  for (const o of on) { const off = Math.abs(o.C.x * cz - o.C.z * sx); if (o !== f && off < o.R) disc(o.C, Math.sqrt(o.R * o.R - off * off), 'rgba(240,228,214,0.5)'); } // the others, where the cut passes through them
  if (f.stalk && !f.N) { c.strokeStyle = 'rgb(244,236,226)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(uc), Y(f.C.y)); c.lineTo(X(uc), Y(cavTop(f.C.x))); c.stroke(); }
  disc(f.C, f.R, 'rgb(246,238,228)'); c.strokeStyle = 'rgb(67,198,192)'; c.lineWidth = 1.8; c.stroke();
  c.font = '600 10px "IBM Plex Sans", system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(223,232,236,0.8)'; c.fillText(cor ? 'L' : 'A', 5, H / 2); c.fillText(cor ? 'R' : 'P', W - 12, H / 2);
}

// ---------- what the anatomy case is given ----------
// Its start sheet's rows (offered for a tour), the stops to add to a tour, and what to show, move and name.
AX.figo = AX.figo.filter(t => FIB.by[t]); AX.path = AX.path.filter(p => p === 'fib');
FIB.where = p => (utOut(p.x, p.y, p.z) > 0 ? 1 : p.y >= CAV.Y0 && Math.pow(p.x / Math.max(1e-6, cavW(p.y)), 2) + Math.pow(p.z / cavT(p.y), 2) < 1 ? -1 : 0); // for the checks: is a place in the uterus's frame outside the uterus (1), in its wall (0) or in its cavity (-1)?
AX.fib = FIB; AX.FIGO = FIGO;
AX.px = {
  options: () => [Object.assign({ label: 'Pathology', opts: [['fib', 'Fibroids', 'Add fibroids to the pelvis: then choose which FIGO types']] }, axOpt('path', true))]
    .concat(AX.path.includes('fib') ? [Object.assign({ label: 'FIGO types', opts: FIGO.map(f => [f.t, f.t.replace('-', '–'), 'Type ' + f.t.replace('-', '–') + '. ' + f.tip]) }, axOpt('figo', true))] : []),
  items: () => fibOn().map(f => f.q), show: fibShow, update: fibUpdate, what: P => { const f = fibAt(P); return f ? f.n : null; }
};
axBuild();
