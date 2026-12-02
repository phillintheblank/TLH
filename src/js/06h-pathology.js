// ---------- findings: fibroids by FIGO type, and benign ovarian cysts ----------
// Pathology that can be added to the shared pelvis. One case shows it so far: the anatomy case's tour can add uterine
// fibroids and ovarian cysts, each with a stop of its own at the head of the tour.
// Fibroids: one for each type of the FIGO leiomyoma subclassification (types 0 to 8 and the hybrid 2-5; Munro et al.
// 2011, revised 2018). A fibroid is a ball in the uterus's own frame. One that distorts the serosa (types 5, 6 and 7,
// the cervical type 8 and the hybrid) also has a cover, which is what the scope sees: serosa and a little wall
// stretched over it and run into the uterus's own surface. The others lie wholly in the wall or the cavity and show
// nothing at laparoscopy: for them the uterus is made translucent (AX.thru) and its cavity is drawn inside it. The
// uterus's own mesh is not changed.
// Ovarian cysts: a simple cyst, a dermoid and an endometrioma. Each is a ball in an ovary's own frame, drawn as a cover
// of stretched cortex run into that ovary, which is not changed either. It rests on the uterus, the pelvic wall and
// the rectosigmoid: it turns its ovary to lie clear of them, and lifts it where turning is not enough. What a cyst
// holds cannot be seen from outside: its stop shows it cut open, and as ultrasound shows it, in two drawings under the
// picture.
const FIB = { on: false, g: 0, K: 0.24, by: {}, skin: [UT.mesh], cavity: null, glass: wet({ map: TEX.uterus, tri: { k: 0.2, n: 0.3, m: 1 }, bs: 0.6, transparent: true, side: THREE.DoubleSide }) }; // g: how far the uterus is seen through; K: the width of the fillet where a cover meets the uterus; skin: what turns translucent
const _f1 = new V3(), _f2 = new V3(), _f3 = new V3(), _f4 = new V3(), _f5 = new V3();
const PX_PICKS = []; // what of the findings can be pointed at: theirs, not the pelvis's, so that a case which has the pelvis without them has none of it
const ballPts = n => { const o = []; for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; o.push(V(r * Math.cos(a), y, r * Math.sin(a))); } return o; }; // n ways out from a centre, spread evenly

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
  { t: '7', tip: 'Subserosal: pedunculated', R: 0.7, on: [60, 8.4, 0], e: 0.1, stalk: [0.45, 0.07], pose: {}, d: 12.5, thru: 0,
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
// The cover of a body that lifts the surface of the organ it lies in: the smooth union of a ball (the body and what
// covers it) with the organ, as seen from the ball's centre, down to where it has become the organ's own surface. All
// in the organ's own frame. C: the ball's centre; A: the way its summit points; Rs(d): its radius in the direction d;
// far(p): how far outside the organ p lies; paint(p, c, far): colours a place on it, and may shift it. (th, ph): how
// far round from the summit, and the bearing.
function pathCover(C, A, Rs, far, paint, nu, nv) {
  const K = FIB.K, T1 = new V3(1, 0, 0), T2 = new V3(), d = new V3(), q = new V3(), rim = [];
  T1.addScaledVector(A, -A.x); if (T1.lengthSq() < 0.05) T1.set(0, 0, 1).addScaledVector(A, -A.z); T1.normalize(); T2.crossVectors(A, T1);
  const dir = (th, ph) => d.copy(A).multiplyScalar(Math.cos(th)).addScaledVector(T1, Math.sin(th) * Math.cos(ph)).addScaledVector(T2, Math.sin(th) * Math.sin(ph));
  const at = r => far(q.copy(C).addScaledVector(d, r)), smin = (a, b) => { const h = Math.max(K - Math.abs(a - b), 0) / K; return Math.min(a, b) - (h * h * K) / 4; };
  for (let i = 0; i <= nu; i++) { let lo = 0, hi = Math.PI; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; dir(m, (i / nu) * TAU); if (at(Rs(d) + K) >= 0) lo = m; else hi = m; } rim.push(lo); } // where, at each bearing, the cover has run into the organ
  return paramSurface(nu, nv, (u, v, p, c) => {
    dir(v * rim[Math.round(u * nu)], u * TAU); const R = Rs(d); let lo = 0, hi = R + K;
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (smin(m - R, at(m)) < 0) lo = m; else hi = m; }
    p.copy(C).addScaledVector(d, hi); paint(p, c, far(p));
  }, { closedU: true, su: 3, sv: 2, flip: true });
}
// a fibroid's: paler over the fibroid, and with the same slight unevenness as the uterus's own surface, so that the two meet
const fibCover = f => pathCover(f.C, f.N, () => f.R + f.e, utFar, (p, c, far) => { const w = sstep(0.03, 0.55 * f.R, far), k = 1 + 0.035 * (fbm3(p.x * 0.55 + 3, p.y * 0.55, p.z * 0.55 + 7, 3) - 0.5); p.x *= k; p.z *= k; c[0] = 1 + 0.16 * w; c[1] = 1 + 0.5 * w; c[2] = 1 + 0.44 * w; }, 44, 22);
const fibBall = (R, seed) => paramSurface(30, 20, (u, v, p) => { const th = v * Math.PI, ph = u * TAU, x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph), r = R * (1 + 0.05 * (fbm3(x * 1.7 + seed, y * 1.7, z * 1.7, 2) - 0.5)); p.set(r * x, r * y, r * z); }, { closedU: true, su: 2, sv: 1 });
function fibMesh(f, geo, mat, pick) { // pick: the scope can point at it
  const m = new THREE.Mesh(geo, mat);
  if (pick) { axReg(m, 'figo', null, { figo: f.t }, PX_PICKS); FIB.skin.push(m); f.out.push(m); } else { m.visible = false; f.inn.push(m); }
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
      if (f.N) { axReg(t.mesh, 'figo', null, { figo: f.t }, PX_PICKS); FIB.skin.push(t.mesh); f.out.push(t.mesh); } else { t.mesh.visible = false; f.inn.push(t.mesh); }
      UT.g.add(t.mesh);
    }
    if (f.N) { f.lid = fibMesh(f, f.stalk ? fibBall(f.R + f.e, 7) : fibCover(f), MAT.uterus, true); if (f.stalk) { f.lid.position.copy(f.C); f.hang = ball; f.at = new V3(); } }
    f.ring = ballPts(26).map(d => ({ l: d.multiplyScalar(f.R + f.e), w: new V3() })); // points on it, from its centre, for its outline in the picture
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
// the stalk leaves the uterus; it rests on the uterus, keeps off the pelvic wall, and follows when the uterus is moved:
// it swings a moment behind, and its stalk does not stretch.
const FB_G = V(0, -0.87, 0.5).multiplyScalar(0.6);
// A ball of radius Rs round l, in the uterus's own frame, is put off the uterus by its own surface, since the uterus's
// distance is only good close to it and the ball's centre may be centimetres away: the place on the ball that lies
// deepest in the uterus is brought out to the surface. Returns whether it was moved.
const BALL = ballPts(96);
function utOff(l, Rs) {
  const p = _f5; let deep = 0, at = null;
  for (const d of BALL) { p.copy(d).multiplyScalar(Rs).add(l); const f = utOut(p.x, p.y, p.z); if (f < 0) { const far = f / Math.max(0.35, utGrad(p, _f4).length()); if (far < deep) { deep = far; at = d; } } }
  if (at) l.addScaledVector(at, deep - 0.03);
  return !!at;
}
function wallClear(c, Rs) { const dy = c.y - BOWL_YC, r = bowlR(c.z, Math.max(0, dy / Math.hypot(c.x, dy))), t = Math.hypot(c.x / Math.max(0.5, r[0] - Rs), dy / Math.max(0.5, r[1] - Rs)); if (t > 1) { c.x /= t; c.y = BOWL_YC + dy / t; } } // a ball of radius Rs round c, in the pelvis, is put inside the pelvic wall
function pathClear(c, Rs) { const l = _f3.copy(c).applyMatrix4(UT.Minv); if (utOff(l, Rs)) c.copy(l).applyMatrix4(UT.M); wallClear(c, Rs); } // and off the uterus as well
function fibHang(f, dt) {
  const L = f.stalk[0] + f.R + f.e, Rs = f.R + f.e, base = _f1.copy(f.S).applyMatrix4(UT.M), c = _f2.copy(f.N).transformDirection(UT.M).multiplyScalar(0.4).add(FB_G).setLength(L).add(base), held = p => { for (let i = 0; i < 6; i++) { pathClear(p, Rs); p.sub(base).setLength(L).add(base); } }; // six passes: on a short stalk it is turned aside a little at a time
  held(c); if (f.at.lengthSq() === 0) f.at.copy(c); else held(f.at.lerp(c, 1 - Math.exp(-7 * dt))); // it takes a moment to follow, at its stalk's length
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

// ---------- benign ovarian cysts ----------
// Each: t and tip: its box on the start sheet; k: the ovary it is in; R its radius; off: where its centre lies from the
// ovary's (cm toward the midline, toward the front, toward the head); lob: how uneven its surface is; d, pose, sig: how
// it is shown. tint(p, c, w): the colour of the stretched cortex over it at p, w being how far it has drawn clear of
// the ovary. f: what it is, how it looks at laparoscopy, what is inside and on ultrasound; w: what it changes for the
// surgeon; cap: what is said beside its two drawings. The sources for the text are in the README.
const OVC = { on: false, by: {}, now: { R: null, L: null }, lumps: [] }; // now: the cyst each ovary carries; lumps: the fibroids that stand out of the uterus, for a cyst to rest on
const CYSTS = [
  { id: 'simple', t: 'Simple cyst', tip: 'One thin-walled chamber of clear fluid', k: 'R', R: 1.9, off: [0.7, -1.3, 0.9], lob: 0.012, d: 11.5, pose: { yaw: -0.25 },
    n: 'Simple cyst of the right ovary',
    tint(p, c, w) { c[0] = lerp(1, 0.66, w); c[1] = lerp(1, 0.82, w); c[2] = lerp(1, 1.0, w); },
    f: ['One chamber of clear fluid in a thin, smooth wall. It may be a follicle or a corpus luteum that has not gone, or a serous cystadenoma: they are not told apart by eye.', 'The ovary is stretched smooth over it. The wall is thin and tense, the fluid shows through it blue-grey, and fine vessels cross it. Nothing is stuck to it.', 'Cut open, its lining is smooth, with nothing growing from it. On ultrasound it is black, with a thin wall and brighter echoes behind it.'],
    w: 'In one large population, a simple cyst was seen in about a quarter of women under 50 who had a pelvic ultrasound, and it carried no added risk of ovarian cancer. Most small ones need no follow-up; one that grows is likely to be a cystadenoma. It is operated on when it persists and grows, twists, or hurts. At operation look at its lining: a growth on the wall means it is not a simple cyst.',
    cap: '<b>Cut open, and on ultrasound.</b> One chamber of clear fluid in a thin, smooth wall. On the scan: no echoes within it, and brighter tissue behind it.' },
  { id: 'dermoid', t: 'Dermoid', tip: 'Mature cystic teratoma: sebum and hair', k: 'R', R: 2.2, off: [0.8, -1.5, 1.0], lob: 0.05, d: 12, pose: { yaw: -0.25 },
    n: 'Dermoid cyst of the right ovary',
    tint(p, c, w) { const m = fbm3(p.x * 0.8 + 2, p.y * 0.8, p.z * 0.8 + 9, 3); c[0] = lerp(1, lerp(1.08, 1.05, m), w); c[1] = lerp(1, lerp(0.98, 1.03, m), w); c[2] = lerp(1, lerp(0.7, 0.9, m), w); },
    f: ['A mature cystic teratoma: a cyst lined by skin, which fills it with sebum and hair. It is the commonest germ-cell tumour of the ovary, found at a mean age of about 30, and one in ten is in both ovaries.', 'Smooth, firm and pale, yellow-white where the sebum shows through the stretched ovary. It is heavy, and can carry the ovary into the cul-de-sac or in front of the uterus, and twist it.', 'Cut open: sebum, which is liquid at body heat, and hair, most of it growing from a nodule on the wall. Teeth or fragments of bone lie in that nodule in about half. On ultrasound the nodule is a brighter mound on the wall; a tooth or a piece of bone is a bright, irregular echo with a clean shadow behind it; hair shows as bright lines and dots.'],
    w: 'It is shelled out of the ovary, which is kept. Look at the other ovary. Spilled sebum and hair can inflame the peritoneum, so it is taken out in a bag: in one series the contents spilled from 62% of those drawn out through a port unbagged and from 14% of those bagged. Peritonitis afterwards is rare, about 0.2%; wash until the fluid is clear. Malignant change is rare, and the nodule is a common site of it.',
    cap: '<b>Cut open, and on ultrasound.</b> Sebum and hair, and the nodule on the wall that the hair grows from, with two teeth and a plate of bone in it. On the scan: the nodule is a brighter mound; each tooth and the bone is a bright, irregular echo that casts its own shadow; hair is bright lines and dots.' },
  { id: 'endo', t: 'Endometrioma', tip: 'A cyst of old blood, lined by endometriosis', k: 'L', R: 1.75, off: [-0.3, -0.8, 0.2], lob: 0.07, d: 11.5, pose: { yaw: 0.3, pitch: 0.4 }, sig: 0.6,
    n: 'Endometrioma of the left ovary',
    tint(p, c, w) { const m = sstep(0.3, 0.46, fbm3(p.x * 1.5 + 4, p.y * 1.5 + 1, p.z * 1.5, 3)), r = sstep(0.58, 0.7, fbm3(p.x * 3.6, p.y * 3.6 + 5, p.z * 3.6, 2)) * (1 - 0.5 * m); c[0] = lerp(1, lerp(lerp(0.96, 0.27, m), 0.6, r), w); c[1] = lerp(1, lerp(lerp(0.9, 0.18, m), 0.3, r), w); c[2] = lerp(1, lerp(lerp(0.92, 0.27, m), 0.14, r), w); }, // m: where the old blood shows through the wall; r: rust-brown spots
    f: ['A cyst of old blood in the ovary, lined by endometriosis: the chocolate cyst. In most, the ovary\'s cortex has been drawn in over implants that bled on its surface, so that the wall of the cyst is cortex turned inward.', 'A thick, pale wall with dark blue-brown showing through it, puckered and rust-stained where it is stuck down. It is seldom free: it is usually stuck in the ovarian fossa, where the ureter runs under it, and often to the sidewall, the tube, the back of the uterus and the bowel.', 'Cut open: thick, dark brown fluid, and a lining stained by it. On ultrasound: one chamber of even, low echoes, like ground glass, with nothing solid in it.'],
    w: 'It is a sign of more disease than itself: in one series of 1,785 women with endometriosis only 1% had it in the ovary alone. Freeing the ovary from the sidewall usually opens the cyst, and the ureter may be caught in the same scar, so find the ureter first. Stripping the wall takes follicles with it and lowers the ovarian reserve: how much to do is weighed against her wish for a pregnancy. It is found on the left more often than the right.',
    cap: '<b>Cut open, and on ultrasound.</b> Thick, dark brown fluid in a stained wall, stuck down on one side. On the scan: one chamber of even, low echoes, like ground glass.' }
];
const cystOn = () => (AX.mode === 'tour' && AX.path.includes('cyst') ? CYSTS.filter(c => AX.cyst.includes(c.id)) : []); // the ones added to the pelvis in hand
// How far outside an ovary's own surface a place in its frame lies (negative: inside), near enough.
function ovOut(sd, p) { const x = p.x / OV_R[0], y = p.y / OV_R[1], z = p.z / OV_R[2], r = Math.hypot(x, y, z); return r < 1e-6 ? -0.7 : (r - sd.ovK(x / r, y / r, z / r)) * 0.8; }
(function () {
  for (const cy of CYSTS) {
    OVC.by[cy.id] = cy; const sd = cy.sd = AN.side[cy.k], G = new SideGeom(sd.s).compute(poseMat(NEUTRAL, new THREE.Matrix4()), null, null), w = V(-cy.off[0] * sd.s, cy.off[1], cy.off[2]);
    cy.Cw = G.ovC.clone().add(w); // where it is in the pelvis: kept up as the ovary moves
    cy.L = w.applyQuaternion(G.ovQ.clone().invert()); cy.A = cy.L.clone().normalize(); // and in the ovary's own frame, with the way its free pole points
    const Rs = d => cy.R * (1 + cy.lob * (fbm3(d.x * 1.7 + 5, d.y * 1.7, d.z * 1.7 + cy.R, 2) - 0.5));
    cy.mesh = axReg(new THREE.Mesh(pathCover(cy.L, cy.A, Rs, p => ovOut(sd, p), (p, c, far) => cy.tint(p, c, sstep(0.05, 0.35, far)), 56, 30), MAT.ovary), 'ovary', cy.k, { cyst: cy.id }, PX_PICKS); sd.ovary.add(cy.mesh);
    cy.lift = { curve: 'ridge', s: sd.s, u: 0.4, off: new V3(), nat: new V3() }; // its pull on the adnexa, at the ovary's place on the ridge
    cy.lump = { C: new V3(), R: 0 }; // the ball the tube's end lies on while the cyst is there (SIDEK lumps)
    cy.ring = ballPts(26).map(d => ({ l: d.multiplyScalar(cy.R), w: new V3() })); // points on it, from its centre, for its outline in the picture
    AXV['cyst' + cy.id] = () => ({ g: cy.Cw.toArray(), d: cy.d, pose: cy.pose, sig: cy.sig });
    // what the tour is given: a stop like any structure's, marked on the side of the cyst that faces the scope, with its two drawings to go under the picture
    cy.q = { id: 'cyst' + cy.id, n: cy.n, g: 'Ovarian cysts', t: 1, v: 'cyst' + cy.id, f: cy.f, w: cy.w, at: (k, o) => o.subVectors(camera.position, cy.Cw).setLength(cy.R).add(cy.Cw), rim: true, area: () => cy.ring.map(p => p.w.copy(p.l).add(cy.Cw)), hit: P => cystAt(P) === cy,
      inset: (c, W, H) => c.drawImage(cy.img || (cy.img = cystImg(cy)), 0, 0, W, H), insetW: 348, cap: cy.cap };
  }
})();
const cystAt = P => (P.mesh && P.mesh.userData.cyst ? OVC.by[P.mesh.userData.cyst] : null); // which cyst a pick is on
function cystShow(on) { OVC.on = on; OVC.now.R = OVC.now.L = null; for (const cy of CYSTS) cy.arm = null; for (const k of ['R', 'L']) SIDEK[AN.side[k].s].lumps = on ? CYSTS.filter(c => c.k === k).map(c => c.lump) : null; cystUpdate(0); }
// A cyst is put off any fibroid that stands out of the uterus (OVC.lumps), ball from ball and a millimetre more for
// the fibroid's cover where it runs into the uterus; and off the uterus (utOff).
function utClear(c, Rs) {
  const l = _f3.copy(c).applyMatrix4(UT.Minv), p = _f5; let moved = false;
  for (const m of OVC.lumps) { const g = l.distanceTo(m.C) - Rs - m.R - m.e - 0.12; if (g < 0) { l.addScaledVector(p.subVectors(l, m.C).normalize(), -g); moved = true; } }
  return utOff(l, Rs) || moved ? c.copy(l).applyMatrix4(UT.M) : c;
}
// A ball of radius Rs round c is put off the uterus, off the pelvic wall, which is uneven by up to 2 mm, and off the
// rectosigmoid and the fat on it, which stands up to 3.4 mm.
function cystClear(c, Rs) {
  utClear(c, Rs); wallClear(c, Rs + 0.2); const R = AN.rectumArr; let b = 0, bd = 1e9;
  for (let j = 0; j < R.length; j++) { const d = R[j].distanceToSquared(c); if (d < bd) { bd = d; b = j; } }
  const gap = Math.sqrt(bd) - Rs - rectR(b / (R.length - 1)) - 0.36; if (gap < 0) c.addScaledVector(_f1.subVectors(c, R[b]).normalize(), -gap);
}
// Each ovary carries one cyst at a time. Where two have been chosen for one ovary, it carries the one whose stop the
// tour is at, and keeps it until the tour comes to the other's.
// A cyst rests on the uterus, on a fibroid that stands out of it, on the pelvic wall and on the rectosigmoid, and does
// not pass into them. It turns its ovary on
// the ovary's ligaments as far as that will take it clear (cy.arm: from the ovary's centre to its own, as it lies);
// where turning is not enough it lifts the ovary bodily, and the ligaments, the tube's mesentery and the leaf of the
// broad ligament come with it, as they do when an instrument lifts the adnexa (cy.lift, among S.pulls).
// A cyst this size would lie over the sidewall whichever way the adnexa were held, so while they are held aside to
// show the sidewall (AX.tugs) it is not drawn: it shrinks into the ovary as they are taken up, and comes back when
// they are let go.
const _fq = new THREE.Quaternion(), _f6 = new V3(), _f7 = new V3();
function cystUpdate(dt) {
  const on = OVC.on ? cystOn() : [], q = S && S.running && STEPS[S.step] ? STEPS[S.step].q : null, ease = 1 - Math.exp(-7 * dt); // ease: it takes a moment to follow
  for (const k of ['R', 'L']) { const mine = on.filter(c => c.k === k); OVC.now[k] = mine.find(c => c.q === q) || (mine.includes(OVC.now[k]) ? OVC.now[k] : mine[0] || null); }
  OVC.lumps = FIB.on ? fibOn().filter(f => f.lid) : [];
  for (const cy of CYSTS) {
    const ov = cy.sd.ovary, size = OVC.now[cy.k] === cy ? 1 - easeIO(AX.tugs[cy.k].p) : 0, len = cy.L.length(), lift = cy.lift, held = S ? S.pulls.indexOf(lift) : -1;
    cy.mesh.visible = size > 0.02; cy.mesh.scale.setScalar(size); cy.lump.R = cy.mesh.visible ? cy.R * size : 0;
    if (!cy.mesh.visible || held < 0) lift.off.set(0, 0, 0); // nothing of its lift is in the pelvis as it was drawn this time
    if (cy.mesh.visible && S && held < 0) S.pulls.push(lift); else if (!cy.mesh.visible && held >= 0) S.pulls.splice(held, 1);
    if (!cy.mesh.visible) { cy.arm = null; continue; }
    const nat = _f6.copy(ov.position).sub(lift.off), c = _f2.copy(cy.L).applyQuaternion(ov.quaternion).add(nat); // the ovary's centre with nothing lifting it, and the cyst's as the ovary lies
    for (let i = 0; i < 2; i++) { cystClear(c, cy.R); c.sub(nat).setLength(len).add(nat); }
    c.sub(nat); if (cy.arm) c.copy(cy.arm.lerp(c, ease)).setLength(len); cy.arm = (cy.arm || new V3()).copy(c);
    ov.quaternion.premultiply(_fq.setFromUnitVectors(_f1.copy(cy.L).applyQuaternion(ov.quaternion).normalize(), _f7.copy(c).normalize()));
    const w = _f7.copy(c).add(nat); c.copy(w); for (let i = 0; i < 8; i++) cystClear(c, cy.R); // where turning has left it, and where it would lie clear: eight passes, since what it is pressed between push it by turns
    c.lerp(utClear(_f1.copy(c), cy.R), 0.5); // and pressed between the uterus and what is behind it, where it cannot lie clear of both, it lies between them
    lift.off.lerp(c.sub(w).multiplyScalar(size), ease);
    cy.Cw.copy(cy.arm).add(ov.position); cy.lump.C.copy(cy.arm).multiplyScalar(size).add(ov.position);
  }
}

// ---------- a cyst cut open, and on ultrasound ----------
// Under the picture at a cyst's stop, two drawings side by side: the ovary cut through the cyst, and how the cyst shows
// on a transvaginal scan. They are drawings of the model's cyst, made here; neither is an image from a patient. Each is
// made once and kept (cy.img).
const CYI = { W: 348, H: 112, w: 168, sc: 2 }; // the pair's size, and one drawing's width; drawn at twice that
function cystImg(cy) {
  const cv = document.createElement('canvas'), sc = CYI.sc, c = cv.getContext('2d'); cv.width = CYI.W * sc; cv.height = CYI.H * sc;
  const im = c.createImageData(CYI.w * sc, CYI.H * sc); cystEcho(cy, im.data, CYI.w * sc, CYI.H * sc, sc); c.putImageData(im, (CYI.W - CYI.w) * sc, 0);
  c.scale(sc, sc); c.lineJoin = c.lineCap = 'round'; cystCut(cy, c);
  c.fillStyle = '#0a0f12'; c.fillRect(CYI.w, 0, CYI.W - 2 * CYI.w, CYI.H); c.fillStyle = 'rgba(223,232,236,0.16)'; c.fillRect(CYI.W / 2 - 0.5, 8, 1, CYI.H - 16); // the gap between the two
  c.font = '600 8px "IBM Plex Sans", system-ui, sans-serif'; c.textBaseline = 'top'; c.fillStyle = 'rgba(223,232,236,0.78)'; c.fillText('CUT OPEN', 6, 5); c.fillText('ULTRASOUND', CYI.W - CYI.w + 6, 5);
  return cv;
}
// A dermoid's nodule (the Rokitansky protuberance) and what lies in it, in its own frame: x along the cyst's wall, y in
// toward the middle of the cyst, in points of the cut view, from the nodule's middle. What is hard in it is teeth and
// bone, each an outline of its own: a small molar, a single-rooted tooth that stands out of the nodule, and a curved
// plate of bone. edge(a): how far the nodule reaches from its middle, a round from x: a mound with lobes, not a ball.
const DERM = { IN: 12, edge: a => 16 * (1 + 0.14 * Math.sin(3 * a + 0.7) + 0.09 * Math.sin(5 * a + 2.1)), parts: [ // IN: how far inside the cyst's wall its middle lies
  { kind: 'tooth', at: [-8, 0.5], rot: 2.9, k: 0.82, pts: [[-4.6, -1.5], [-5, -4.5], [-3.8, -6.6], [-2, -5.8], [0, -6.9], [2, -5.8], [3.8, -6.6], [5, -4.5], [4.6, -1.5], [4.1, 0.6], [4.4, 3], [3.7, 7], [2.6, 7.4], [1.7, 3.2], [0, 1.5], [-1.7, 3.2], [-2.8, 7.6], [-3.8, 7], [-4.3, 3], [-4.1, 0.6]] },
  { kind: 'tooth', at: [10, 8], rot: Math.PI, k: 0.75, pts: [[-2.6, -1], [-2.8, -4], [-1.4, -6.2], [0, -7], [1.4, -6.2], [2.8, -4], [2.6, -1], [2.1, 1], [1.6, 5], [0.6, 9], [-0.4, 9.2], [-1.4, 5], [-2.1, 1]] },
  { kind: 'bone', at: [6.1, -4.2], rot: 1.45, k: 0.8, pts: [[-6, -0.6], [-3.5, -1.9], [0, -2.3], [3.4, -1.7], [6.2, -0.2], [6.6, 1.6], [4, 1.1], [0.2, 0.7], [-3.2, 1.2], [-5.6, 2.2], [-6.6, 1]] }] };
// The nodule in a picture: its middle at (ox, oy), the cyst's wall behind it the way a points, k of the picture's units
// to a point of the cut view. to(x, y, out): a place in its frame, in the picture; from(x, y, out): the other way;
// parts: the outlines of its teeth and bone in the picture, each with the box it lies in and its long axis (tip, root).
function dermIn(ox, oy, a, k) {
  const tx = -Math.sin(a), ty = Math.cos(a), nx = -Math.cos(a), ny = -Math.sin(a), to = (x, y, o) => { o[0] = ox + k * (x * tx + y * nx); o[1] = oy + k * (x * ty + y * ny); return o; };
  const from = (x, y, o) => { const dx = (x - ox) / k, dy = (y - oy) / k; o[0] = dx * tx + dy * ty; o[1] = dx * nx + dy * ny; return o; };
  const parts = DERM.parts.map(p => {
    const c = Math.cos(p.rot), sn = Math.sin(p.rot), at = (q, o) => to(p.at[0] + p.k * (q[0] * c - q[1] * sn), p.at[1] + p.k * (q[0] * sn + q[1] * c), o), pts = p.pts.map(q => at(q, [0, 0])), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return { kind: p.kind, pts, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], tip: at([0, -7], [0, 0]), root: at([0, 8], [0, 0]) };
  });
  return { to, from, parts, inside: (x, y) => { const q = from(x, y, _dm); return Math.hypot(q[0], q[1]) < DERM.edge(Math.atan2(q[1], q[0])); } };
}
const _dm = [0, 0];
function inPoly(pts, x, y) { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])) on = !on; } return on; }
// The ovary in section. What is left of the ovary is a lobe at one pole with follicles in it; its cortex goes on round
// the cyst, stretched thin. Inside that is the cyst's own wall, and what it holds.
function cystCut(cy, c) {
  const x = 100, y = 59, R = 40, rnd = prng(977 + cy.R * 100), disc = (r, fill, ox, oy) => { c.fillStyle = fill; c.beginPath(); c.arc(x + (ox || 0), y + (oy || 0), r, 0, TAU); c.fill(); };
  c.fillStyle = 'rgb(232,190,184)'; c.beginPath(); c.ellipse(47, 63, 31, 19, -0.2, 0, TAU); c.fill(); // the ovary
  c.fillStyle = 'rgb(150,170,198)'; for (const [fx, fy, fr] of [[28, 58, 4.6], [40, 72, 3.3], [35, 49, 2.6]]) { c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.fill(); } // follicles
  disc(R + 2.4, 'rgb(236,200,192)'); // cortex over the cyst
  if (cy.id === 'simple') {
    disc(R + 0.7, 'rgb(250,240,230)'); const g = c.createRadialGradient(x - 12, y - 14, 3, x, y, R); g.addColorStop(0, 'rgb(250,250,238)'); g.addColorStop(0.75, 'rgb(232,232,204)'); g.addColorStop(1, 'rgb(208,206,170)'); disc(R - 0.5, g); // a thin wall; clear fluid, the colour of straw
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, R - 9, -2.5, -1.7); c.stroke();
  } else if (cy.id === 'dermoid') {
    disc(R + 0.5, 'rgb(246,234,216)'); disc(R - 2.4, 'rgb(236,202,108)'); // a wall like skin; sebum
    c.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = rnd() * TAU, r = 6 + rnd() * (R - 16); c.strokeStyle = 'rgba(250,232,160,0.5)'; c.beginPath(); c.arc(x + r * Math.cos(a) * 0.5, y + r * Math.sin(a) * 0.5, 8 + rnd() * 14, a, a + 0.8 + rnd()); c.stroke(); }
    const na = 0.75, nx = x + (R - DERM.IN) * Math.cos(na), ny = y + (R - DERM.IN) * Math.sin(na), nod = dermIn(nx, ny, na, 1), o = [0, 0]; // the nodule on the wall: skin and fat, with teeth and a plate of bone in it
    const outline = pts => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
    c.save(); c.beginPath(); c.arc(x, y, R - 2.2, 0, TAU); c.clip();
    c.fillStyle = 'rgb(226,174,154)'; c.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, e = DERM.edge(a); nod.to(e * Math.cos(a), e * Math.sin(a), o); if (i) c.lineTo(o[0], o[1]); else c.moveTo(o[0], o[1]); } c.fill();
    c.fillStyle = 'rgb(246,216,134)'; for (const [fx, fy, fa, fb] of [[-2, -8.5, 4.4, 2.6], [11, -3, 3.4, 2.4], [-3, 9.5, 4, 2.6], [-11.5, 7, 2.8, 2]]) { nod.to(fx, fy, o); c.beginPath(); c.ellipse(o[0], o[1], fa, fb, na + 0.9, 0, TAU); c.fill(); } // lobules of fat
    for (const p of nod.parts) {
      outline(p.pts);
      if (p.kind === 'tooth') { const g = c.createLinearGradient(p.tip[0], p.tip[1], p.root[0], p.root[1]); g.addColorStop(0, 'rgb(255,255,250)'); g.addColorStop(0.42, 'rgb(250,246,234)'); g.addColorStop(0.5, 'rgb(240,228,200)'); g.addColorStop(1, 'rgb(230,214,180)'); c.fillStyle = g; } // enamel on the crown, the root yellower
      else c.fillStyle = 'rgb(232,220,192)';
      c.fill(); c.strokeStyle = 'rgba(112,88,62,0.85)'; c.lineWidth = 0.55; c.stroke();
    }
    c.strokeStyle = 'rgba(62,40,28,0.9)'; c.lineWidth = 0.65; // hair, growing from the nodule and coiled in the sebum
    for (let i = 0; i < 40; i++) { const a = na + Math.PI + (rnd() - 0.5) * 2.2, e = DERM.edge(a - na - Math.PI / 2) - 1, sx = nx + e * Math.cos(a), sy = ny + e * Math.sin(a), tw = (rnd() - 0.5) * 2.6, L = 18 + rnd() * 38, mx = sx + L * 0.5 * Math.cos(a + tw * 0.4), my = sy + L * 0.5 * Math.sin(a + tw * 0.4); c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx + 12 * (rnd() - 0.5), my + 12 * (rnd() - 0.5), sx + L * Math.cos(a + tw), sy + L * Math.sin(a + tw)); c.stroke(); }
    c.restore();
  } else {
    c.fillStyle = 'rgb(226,166,156)'; c.beginPath(); c.moveTo(168, 62); c.quadraticCurveTo(140, 96, 96, 112); c.lineTo(168, 112); c.closePath(); c.fill(); // the sidewall it is stuck to
    c.strokeStyle = 'rgba(244,234,226,0.9)'; c.lineWidth = 1.1; for (let i = 0; i < 6; i++) { const a = 0.35 + 0.16 * i; c.beginPath(); c.moveTo(x + (R + 1) * Math.cos(a), y + (R + 1) * Math.sin(a)); c.lineTo(x + (R + 9 + 5 * rnd()) * Math.cos(a + 0.1 * (rnd() - 0.5)), y + (R + 9 + 5 * rnd()) * Math.sin(a + 0.08)); c.stroke(); } // adhesions
    disc(R + 1.6, 'rgb(240,228,218)'); disc(R - 2.2, 'rgb(150,84,52)'); // a thick, scarred wall; its lining stained with old blood
    const g = c.createRadialGradient(x - 10, y - 12, 4, x, y, R); g.addColorStop(0, 'rgb(98,54,36)'); g.addColorStop(1, 'rgb(46,22,18)'); disc(R - 3.8, g); // thick, dark brown fluid
    for (let i = 0; i < 5; i++) { const a = rnd() * TAU, r = rnd() * (R - 14); disc(3 + rnd() * 4, 'rgba(30,12,12,0.55)', r * Math.cos(a), r * Math.sin(a)); }
    c.strokeStyle = 'rgba(190,130,96,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R - 12, -2.5, -1.8); c.stroke();
    for (let i = 0; i < 5; i++) { const a = 0.3 + 0.2 * i + 0.1 * rnd(); disc(1.2, 'rgb(196,52,48)', (R - 3) * Math.cos(a), (R - 3) * Math.sin(a)); } // implants still bleeding, where the cortex was drawn in
    c.strokeStyle = 'rgba(120,66,40,0.9)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, R + 1.6, 0.3, 1.25); c.stroke(); // rust-stained and puckered where it is stuck down
  }
}
// The scan: a sector from a probe at the top, speckled like tissue, with the cyst in the middle of it. data is the
// picture's own pixels (W by H of them, sc to a point). What each cyst shows is from the ultrasound literature: a
// simple cyst has no echoes within it and brighter tissue behind it; an endometrioma is filled with even, low echoes;
// a dermoid has a nodule on its wall, brighter than the sebum, which dims what lies behind it; the teeth and bone in
// it are bright at the face the sound meets and cast a clean shadow, each of its own shape; hair is bright lines and dots.
function cystEcho(cy, data, W, H, sc) {
  const ax = W / 2, ay = -14 * sc, R0 = 16 * sc, R1 = 121 * sc, TH = 33 * DEG, cx = ax + 4 * sc, cyy = 55 * sc, Rc = 29 * sc, rnd = prng(311 + cy.R * 100), kind = cy.id;
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (a, b) => { const i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j; return lerp(lerp(hash(i, j), hash(i + 1, j), fa), lerp(hash(i, j + 1), hash(i + 1, j + 1), fa), fb); };
  const cr = Math.hypot(cx - ax, cyy - ay), cth = Math.atan2(cx - ax, cyy - ay), half = Math.asin(Rc / cr);
  // a dermoid's nodule, on the wall nearest the probe. Along each beam (NB of them across the sector): where it enters
  // and leaves the nodule (n0, n1), and where it first meets tooth or bone (hard), beyond which nothing is seen.
  const NB = 240, n0 = new Float32Array(NB).fill(1e9), n1 = new Float32Array(NB), hard = new Float32Array(NB).fill(1e9), beam = th => clamp(Math.round(((th + TH) / (2 * TH)) * (NB - 1)), 0, NB - 1);
  const na = Math.atan2(-0.94, -0.34), kn = Rc / 40, nod = kind === 'dermoid' ? dermIn(cx + (Rc - DERM.IN * kn) * Math.cos(na), cyy + (Rc - DERM.IN * kn) * Math.sin(na), na, kn) : null;
  const inHard = (x, y) => { for (const p of nod.parts) if (x >= p.box[0] && x <= p.box[2] && y >= p.box[1] && y <= p.box[3] && inPoly(p.pts, x, y)) return true; return false; };
  if (nod) for (let b = 0; b < NB; b++) { const th = -TH + (2 * TH * b) / (NB - 1), sn = Math.sin(th), cs = Math.cos(th); for (let r = cr - Rc; r < cr + Rc; r += 0.5) { const x = ax + r * sn, y = ay + r * cs; if (Math.hypot(x - cx, y - cyy) >= Rc) continue; if (nod.inside(x, y)) { n0[b] = Math.min(n0[b], r); n1[b] = r; } if (hard[b] > 1e8 && inHard(x, y)) hard[b] = r; } }
  const hair = []; if (kind === 'dermoid') for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * (Rc - 5 * sc), hx = cx + r * Math.cos(a), hy = cyy + r * Math.sin(a), b = rnd() * Math.PI, L = i < 14 ? (3 + 7 * rnd()) * sc : 0.4 * sc; hair.push([hx - L * Math.cos(b), hy - L * Math.sin(b), hx + L * Math.cos(b), hy + L * Math.sin(b)]); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - ax, dy = y - ay, r = Math.hypot(dx, dy), th = Math.atan2(dx, dy); let v = 0;
    if (r > R0 && r < R1 && Math.abs(th) < TH) {
      const d = Math.hypot(x - cx, y - cyy), rel = (th - cth) / half, mid = Math.sqrt(Math.max(0, 1 - rel * rel)), b = beam(th), past = r - hard[b]; // mid: how much of the cyst the beam through here crosses; past: how far beyond the face of a tooth or bone
      let E = 0.3 + 0.2 * (fbm3(x * 0.012 / sc * 2, y * 0.012 / sc * 2, 3.3, 3) - 0.5) + 0.3 * Math.exp(-Math.pow((r - 109 * sc) / (2.5 * sc), 2)), g = 1, fine = 1, lo = 0.25, hi = 1.5; // tissue, with a bright layer deep to everything
      if (d < Rc) { // within the cyst
        if (kind === 'simple') { E = 0.012 + 0.1 * Math.exp(-(r - (cr * Math.cos((th - cth)) - Math.sqrt(Math.max(0, Rc * Rc - Math.pow(cr * Math.sin(th - cth), 2))))) / (2.5 * sc)); lo = 0.5; hi = 1; } // no echoes, but for a haze just inside the near wall
        else if (kind === 'endo') { E = 0.3; fine = 0.6; lo = 0.62; hi = 0.7; } // even, low echoes: ground glass
        else {
          E = 0.07 + 0.22 * sstep(0.45, 0.7, fbm3(x * 0.02 / sc * 2 + 9, y * 0.02 / sc * 2, 1.1, 2)); fine = 0.8; // sebum, with patches of more echoes
          if (!nod.inside(x, y)) for (const h of hair) { const ex = h[2] - h[0], ey = h[3] - h[1], t = clamp(((x - h[0]) * ex + (y - h[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1); if (Math.hypot(x - h[0] - t * ex, y - h[1] - t * ey) < 0.55 * sc) { E = 0.95; lo = 0.8; hi = 0.3; } }
          if (nod.inside(x, y)) { E = 0.5 + 0.5 * (fbm3(x * 0.05 / sc * 2 + 4, y * 0.05 / sc * 2, 7.7, 2) - 0.5); fine = 0.75; lo = 0.55; hi = 0.8; } // the nodule: fat, skin and matted hair, brighter than the sebum and uneven
          if (past >= 0 && inHard(x, y)) { E = past < 2.2 * sc ? 1.25 : 0.25 + 0.75 * Math.exp(-(past - 2.2 * sc) / (5 * sc)); fine = 0.7; lo = 0.85; hi = 0.25; } // tooth or bone: brightest at the face the sound meets, and fading behind it, so that its shape still shows
        }
      } else if (Math.abs(rel) < 1 && r > cr) g = kind === 'simple' ? 1 + 1.15 * mid : kind === 'endo' ? 1 + 0.45 * mid : 1; // fluid lets sound through: the tissue behind it is brighter
      if (Math.abs(d - Rc) < (kind === 'endo' ? 1.5 : kind === 'dermoid' ? 1.2 : 0.9) * sc) E = Math.max(E, 0.2 + 0.75 * Math.pow(Math.abs(((x - cx) * dx + (y - cyy) * dy) / (d * r || 1)), 1.6)); // the wall: bright where the beam meets it square, faint at the sides
      if (nod) { // behind tooth or bone, a clean shadow through the cyst and beyond it; behind the rest of the nodule, only dimmer
        const own = d < Rc && past >= 0 && inHard(x, y); // on the tooth or bone itself
        if (r > n0[b] && !own) g *= 1 - 0.45 * clamp((Math.min(r, n1[b]) - n0[b]) / (16 * sc), 0, 1);
        if (past > 2.2 * sc && !own) g = 0.07;
      }
      const sp = vn(r / (1.5 * sc * fine), th / (0.021 * fine)); v = E * g * (lo + hi * sp * sp) * (1 - 0.28 * (r - R0) / (R1 - R0));
    }
    const b = Math.round(255 * Math.pow(clamp(v, 0, 1), 0.85)), i = 4 * (y * W + x); data[i] = data[i + 1] = data[i + 2] = b; data[i + 3] = 255;
  }
}

// ---------- what the anatomy case is given ----------
// Its start sheet's rows (offered for a tour), the stops to add to a tour, and what to show, move and name.
AX.path = AX.path.filter(p => p === 'fib' || p === 'cyst'); AX.figo = AX.figo.filter(t => FIB.by[t]); AX.cyst = AX.cyst.filter(t => OVC.by[t]);
FIB.where = p => (utOut(p.x, p.y, p.z) > 0 ? 1 : p.y >= CAV.Y0 && Math.pow(p.x / Math.max(1e-6, cavW(p.y)), 2) + Math.pow(p.z / cavT(p.y), 2) < 1 ? -1 : 0); // for the checks: is a place in the uterus's frame outside the uterus (1), in its wall (0) or in its cavity (-1)?
AX.fib = FIB; AX.FIGO = FIGO; AX.ovc = OVC; AX.CYSTS = CYSTS;
AX.px = {
  options: () => [Object.assign({ label: 'Pathology', opts: [['fib', 'Fibroids', 'Add fibroids to the pelvis: then choose which FIGO types'], ['cyst', 'Ovarian cysts', 'Add benign ovarian cysts to the pelvis: then choose which']] }, axOpt('path', true))]
    .concat(AX.path.includes('fib') ? [Object.assign({ label: 'FIGO types', opts: FIGO.map(f => [f.t, f.t.replace('-', '–'), 'Type ' + f.t.replace('-', '–') + '. ' + f.tip]) }, axOpt('figo', true))] : [])
    .concat(AX.path.includes('cyst') ? [Object.assign({ label: 'Cysts', opts: CYSTS.map(c => [c.id, c.t, c.tip]) }, axOpt('cyst', true))] : []),
  items: () => fibOn().map(f => f.q).concat(cystOn().map(c => c.q)),
  show(on) { axShown(PX_PICKS, on); fibShow(on); cystShow(on); }, update(dt) { fibUpdate(dt); cystUpdate(dt); },
  what: P => { const f = fibAt(P) || cystAt(P); return f ? f.n : null; }
};
axBuild();
