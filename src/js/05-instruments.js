// ---------- instruments, input, tissue interaction, effects ----------
// Every instrument there is. A case lists the ones on its tray, in number-key order (CASE.insts).
// word: what the text of a step calls it (see say).
const INST = {
  grasper: { name: 'Atraumatic grasper', short: 'Grasper', hud: 'GRASPER', word: 'grasper', use: 'Mouse: click to grasp or release. Hands: pinch to hold, relax to let go.' },
  bipolar: { name: 'Advanced bipolar', short: 'Bipolar', hud: 'BIPOLAR', word: 'advanced bipolar', use: 'Hold to seal. Right-click, C, or a second pinch on the sealed zone fires the cut blade.' },
  hook: { name: 'Monopolar hook', short: 'Hook', hud: 'MONOPOLAR CUT', word: 'monopolar hook', use: 'Hold to activate and trace the incision.' },
  suction: { name: 'Suction-irrigator', short: 'Suction', hud: 'SUCTION', use: 'Hold to aspirate blood and smoke. Doubles as a blunt dissector.' },
  needle: { name: 'Needle driver, barbed suture', short: 'Needle driver', hud: 'NEEDLE DRIVER', word: 'needle driver', use: 'Click or pinch on the tissue edge to place a bite.' },
  tenaculum: { name: 'Laparoscopic tenaculum', short: 'Tenaculum', hud: 'TENACULUM', use: 'Click or pinch on the fibroid to lock on. It stays locked: click or pinch again to let go.' },
  inject: { name: 'Injection needle, dilute vasopressin', short: 'Injection needle', hud: 'INJECTION NEEDLE', use: 'Hold with the tip in the myometrium to inject.' }
};
// A case may bring its own set of instruments for the same work (CASE.kit, as the robot-assisted case does). Each of
// them then has its own name, its own look and its own way of holding itself, and does what its namesake here does.
// Text that several sets share names an instrument as {grasper}, and says how it is worked as {hook.use}: say() puts
// that in the words of the set in hand.
const instOf = t => (CASE.kit && CASE.kit.inst[t]) || INST[t];
const say = s => s.replace(/\{(\w+)(?:\.(\w+))?\}/g, (m, t, f) => instOf(t)[f || 'word']);
// Instruments carry the environment map themselves so each can mirror the lit tissue around it at its own strength
// (the scene-wide setting is kept low, because for tissue it is only fill light).
const IM = {
  steel: new THREE.MeshStandardMaterial({ color: 0xb4cbdb, metalness: 0.85, roughness: 0.3, envMap: ENV, envMapIntensity: 1.5 }),
  shaft: new THREE.MeshStandardMaterial({ color: 0x0d0e10, metalness: 0, roughness: 0.5, envMap: ENV, envMapIntensity: 0.6 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x070809, metalness: 0.3, roughness: 0.7, envMap: ENV, envMapIntensity: 0.2 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 0.34, envMap: ENV, envMapIntensity: 0.5 }),
  plate: new THREE.MeshStandardMaterial({ color: 0x8e99a3, metalness: 0.65, roughness: 0.42, envMap: ENV, envMapIntensity: 0.9, side: THREE.DoubleSide }),
  blue: new THREE.MeshStandardMaterial({ color: 0x2a6db5, roughness: 0.36, metalness: 0.1, envMap: ENV, envMapIntensity: 0.5 }),
  thread: new THREE.MeshStandardMaterial({ color: 0x4b2e83, roughness: 0.55 })
};
// parts are built along +z, which runs from the tip back up the shaft
function zCyl(r0, r1, len, z0, mat, seg) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, seg || 20), mat); m.rotation.x = Math.PI / 2; m.position.z = z0 + len / 2; return m; }
function zBox(w, h, len, z0, mat, x, y) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), mat); m.position.set(x || 0, y || 0, z0 + len / 2); return m; }
function xPin(r, len, z, mat) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), mat); m.rotation.z = Math.PI / 2; m.position.z = z; return m; }
// one jaw: a bar that narrows to the tip, with transverse serrations on the face that meets the other jaw (side sg)
function jawGeo(w, h, len, taper, sg, teeth) {
  const g = new THREE.BoxGeometry(w, h, len, 2, 1, 36); g.translate(0, 0, -len / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = -p.getZ(i) / len, k = 1 - taper * Math.pow(q, 1.5), inner = p.getY(i) * sg < 0;
    p.setX(i, p.getX(i) * k);
    let y = p.getY(i) * lerp(1, k, 0.5);
    if (inner && teeth) y += sg * teeth * (Math.abs(((q * 15) % 1) - 0.5) * 2 - 0.5) * sstep(0.1, 0.2, q);
    else if (!inner) y *= 1 - 0.5 * sstep(0.85, 1, q); // the nose rounds off
    p.setY(i, y);
  }
  g.computeVertexNormals(); return g;
}
// A jaw of the advanced bipolar: straight-sided and blunt, a half circle at the nose and rounded across its back.
// plate: instead of the coated body, the bare sealing plate on the face that meets the other jaw (side sg), set in
// from the edge so that the coating shows as a rim round it, and ridged across.
function bluntGeo(R, H, len, sg, plate) {
  const nose = (d, r) => (d <= 0 ? 0 : d < r ? Math.sqrt(1 - Math.pow(1 - d / r, 2)) : 1);
  if (plate) return paramSurface(5, 60, (u, v, p) => {
    const d = (1 - v) * len - 0.09, k = nose(d, R) * sstep(0.07, 0.11, v);
    p.set(lerp(-R, R, u) * k * lerp(1, 0.9, v), -sg * (0.014 + 0.011 * Math.abs(((v * 30) % 1) - 0.5)), -v * len);
  }, {});
  return paramSurface(20, 34, (u, v, p) => {
    const a = u * TAU, vv = 1 - Math.pow(1 - v, 1.6), d = (1 - vv) * len, k = nose(d, R), sn = Math.sin(a); // rows gather toward the nose
    p.set(R * Math.cos(a) * k * lerp(1, 0.9, vv), sg * (sn > 0 ? H * Math.pow(sn, 0.75) * lerp(0.72, 1, sstep(0, 2.2 * R, d)) * Math.pow(k, 0.45) : 0.012 * sn), -vv * len);
  }, { closedU: true, flip: sg > 0 });
}
// A half-circle needle in the jaws of a needle driver (o), as it is loaded for laparoscopic suturing: held two thirds of the
// way back from its point, its wire lying across the jaws and angled 45 degrees forward of them, its curve turning down
// toward the tissue. The needle's point is the working tip of the instrument: the driver itself rides above the tissue.
function loadNeedle(o) {
  const g = o.g, ng = new THREE.Group(), R = 0.85, tx = Math.SQRT1_2, tz = -Math.SQRT1_2, A0 = -Math.PI / 3, A1 = 2 * Math.PI / 3; // radius; the wire's direction in the jaws; the arc, from the swage to the point, with the jaws at angle 0
  const arcPt = (a, out) => out.set(R * Math.sin(a) * tx, -R * (1 - Math.cos(a)), R * Math.sin(a) * tz);
  ng.add(new THREE.Mesh(paramSurface(10, 40, (u, v, p) => {
    const a = lerp(A0, A1, v), r = 0.05 * (v > 0.8 ? lerp(1, 0.06, sstep(0.8, 1, v)) : 1), ca = Math.cos(u * TAU) * r, sa = Math.sin(u * TAU) * r; // tapering to the point
    arcPt(a, p); p.x += ca * Math.sin(a) * tx - sa * tz; p.y += ca * Math.cos(a); p.z += ca * Math.sin(a) * tz + sa * tx;
  }, { closedU: true }), IM.steel));
  o.swage = new THREE.Object3D(); arcPt(A0, o.swage.position); ng.add(o.swage); // where the suture leaves the needle
  ng.position.z = 0.28; g.add(ng); o.needle = ng;
  arcPt(A1, g.position).add(ng.position).negate(); // the whole instrument set back, so that the needle's point is where this hand's tip is
}
// What buildInst returns, for each instrument: g, all of it, built with its tip at the origin; jaws, each on its hinge;
// gape, how far the upper and the lower jaw open, in radians (GAPE if it does not say); fire, how far open the jaws are
// held while its energy is on (as the hand has them, if it does not say); needle and swage, a loaded needle and where the
// suture leaves it. An instrument of another set (CASE.kit) may also have: pose(h, dt), which holds it in place of the
// straight line from port to tip that these keep; and snip, if closing its blades is itself a cut.
const GAPE = [0.42, 0.42];
function buildInst(type) {
  const g = new THREE.Group(), o = { g, jaws: [], needle: null, swage: null };
  const addJaws = (w, h, len, taper, mat, teeth) => {
    for (const sg of [1, -1]) {
      const piv = new THREE.Group(); piv.position.set(0, 0, len);
      const j = new THREE.Mesh(jawGeo(w, h, len, taper, sg, teeth), mat); j.position.y = sg * h * 0.5; piv.add(j);
      piv.userData.sg = sg; g.add(piv); o.jaws.push(piv);
    }
  };
  // hinge: pin through a forked yoke, as on any jawed instrument
  const yoke = (z, wide) => { g.add(xPin(0.065, wide + 0.1, z, IM.steel)); for (const sx of [1, -1]) g.add(zBox(0.05, 0.36, 0.8, z - 0.18, IM.steel, sx * wide / 2)); };
  // ribbed joint between the jaws and the shaft
  const ribs = (z, n, mat) => { for (let i = 0; i < n; i++) { g.add(zCyl(0.255, 0.255, 0.1, z + i * 0.16, mat, 24)); g.add(zCyl(0.19, 0.19, 0.06, z + 0.1 + i * 0.16, IM.dark, 16)); } return z + n * 0.16; };
  const shaft = z => { g.add(zCyl(0.262, 0.262, 0.07, z, IM.steel, 24)); g.add(zCyl(0.25, 0.25, 40, z + 0.07, IM.shaft, 24)); };
  if (type === 'grasper') {
    addJaws(0.36, 0.11, 1.9, 0.45, IM.steel, 0.03);
    for (const piv of o.jaws) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.85), IM.dark); w.position.set(0, piv.userData.sg * 0.108, -0.95); piv.add(w); } // fenestration
    yoke(1.9, 0.4); g.add(zCyl(0.2, 0.25, 0.3, 2.5, IM.steel, 24)); shaft(ribs(2.8, 4, IM.steel));
  } else if (type === 'bipolar') {
    for (const sg of [1, -1]) { // blunt-tipped jaws: a coated body, and on the face that meets the other jaw a bare sealing plate with the blade's track down it
      const piv = new THREE.Group(); piv.position.set(0, 0, 2.1); piv.userData.sg = sg;
      piv.add(new THREE.Mesh(bluntGeo(0.25, 0.17, 2.1, sg, false), IM.ceramic), new THREE.Mesh(bluntGeo(0.18, 0, 2.1, sg, true), IM.plate));
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 1.45), IM.dark); slot.position.set(0, -sg * 0.024, -1.02); piv.add(slot);
      g.add(piv); o.jaws.push(piv);
    }
    yoke(2.1, 0.52); g.add(zCyl(0.27, 0.27, 1.1, 2.7, IM.blue, 24)); shaft(ribs(3.8, 3, IM.ceramic));
    o.gape = [0.5, 0.125]; o.fire = 0.06; // the upper jaw does most of the opening; with the energy on they are closed on the tissue
  } else if (type === 'hook') {
    g.add(zCyl(0.05, 0.05, 1.0, 0, IM.steel, 10));
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.46, 10), IM.steel); b.position.set(0, 0.21, 0.02); g.add(b);
    for (const y of [0, 0.44]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), IM.steel); k.position.set(0, y, 0.02); g.add(k); }
    g.add(zCyl(0.11, 0.2, 1.2, 0.9, IM.ceramic, 24)); shaft(2.1);
  } else if (type === 'suction') {
    g.add(zCyl(0.26, 0.26, 1.6, 0, IM.steel, 24)); g.add(zCyl(0.25, 0.25, 40, 1.6, IM.shaft, 24));
    const hole = new THREE.MeshBasicMaterial({ color: 0x020203 });
    for (const a of [0, 2.1, 4.2]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), hole); h.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.5 + a * 0.12); g.add(h); }
    const end = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18), hole); end.position.z = -0.005; end.rotation.y = Math.PI; g.add(end);
  } else if (type === 'needle') {
    addJaws(0.32, 0.13, 1.3, 0.35, IM.steel, 0.01); o.gape = [0, 0]; // a needle driver stays closed on its needle
    yoke(1.3, 0.36); g.add(zCyl(0.2, 0.25, 0.3, 1.9, IM.steel, 24)); shaft(ribs(2.2, 4, IM.steel));
    loadNeedle(o);
  } else if (type === 'tenaculum') { // two slim curved arms, each ending in a tooth that points at the other
    addJaws(0.2, 0.1, 1.9, 0.55, IM.steel, 0); o.gape = [0.6, 0.6];
    for (const piv of o.jaws) { const sg = piv.userData.sg, t = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 10), IM.steel); t.rotation.x = sg > 0 ? Math.PI : 0; t.position.set(0, -sg * 0.1, -1.8); piv.add(t); }
    yoke(1.9, 0.3); g.add(zCyl(0.2, 0.25, 0.3, 2.5, IM.steel, 24)); shaft(ribs(2.8, 3, IM.steel));
  } else if (type === 'inject') { // a fine needle from a 5 mm sheath
    g.add(zCyl(0.012, 0.03, 1.7, 0, IM.steel, 8)); g.add(zCyl(0.07, 0.2, 0.5, 1.7, IM.blue, 20)); shaft(2.2);
  }
  return o;
}
const newPick = () => ({ hit: false, point: new V3(), normal: new V3(), mesh: null, ent: null, side: null, piece: null, u: 0, v: 0, dist: 0 });
const HAND = {};
for (const [k, sx, inst] of [['L', -1, 'grasper'], ['R', 1, 'bipolar']]) {
  const h = {
    key: k, inst, port: V(8.5 * sx, 3.5, 13.5), tip: V(3.4 * sx, -0.4, 4.6), goal: V(3.4 * sx, -0.4, 4.6), grp: new THREE.Group(), sub: {},
    open: 0.7, openGoal: 0.7, grab: null, exch: 0, exchTo: null, firing: false, depth: 12, roll: 0, sweep: null, near: false, surf: new V3(),
    // each hand has its own pointer, view ray and pick so both instruments can work at once
    ptr: { x: 0, y: 0, on: false, ndc: new THREE.Vector2() }, ray: new THREE.Ray(), pick: newPick(), nearFlag: false, lastUp: -9,
    // pose about the port: direction, commanded insertion, the length actually reached, and contact with tissue
    dir: new V3(), ins: 0, went: 0, cross: false, touch: false, press: 0, pressT: 0, ahead: { hit: false, dist: 0 },
    limT: 0, hid: false, hidT: 0, // limT: held at an edge of the working space just now; hid: the tip is behind tissue as the camera sees it
    // travel asked for this frame: dx, dy across the picture (pixels), dz along the shaft (cm), dv into the picture (pixels' worth); cart: the tip follows exactly
    cmd: { dx: 0, dy: 0, dz: 0, dv: 0, cart: false }
  };
  h.dir.copy(h.tip).sub(h.port); h.ins = h.dir.length(); h.dir.normalize();
  for (const t in INST) { h.sub[t] = buildInst(t); h.sub[t].g.visible = t === inst; h.grp.add(h.sub[t].g); }
  h.std = h.sub; // sub: the set of instruments in use, this one unless the case has its own (CASE.kit)
  scene.add(h.grp); HAND[k] = h;
}
const HANDS = [HAND.L, HAND.R];
let ACTIVE = 'R'; // mouse mode: the hand the mouse drives. Hand mode: the hand that keyboard instrument changes apply to.
const activeHand = () => HAND[ACTIVE];
const otherHand = h => (h === HAND.L ? HAND.R : HAND.L);
const CTRL = { mode: 'mouse' }; // 'mouse' | 'hands'

// ---------- input + picking ----------
const INP = { x: 0, y: 0, inside: false, down: false, ndc: new THREE.Vector2(0, 0), lock: false, noLock: false };
const RAY = new THREE.Raycaster();
// a line of sight that runs exactly along the seam of a surface can slip between the seam's two edges, and the scope on the midline looks straight down the midline seam of the uterus and the bladder: every such line is turned a ten-millionth off true, far less than can be seen
function sight(rc, ndc) { rc.setFromCamera(ndc, camera); const d = rc.ray.direction; d.x += 1e-7; d.y += 6e-8; d.normalize(); return rc; }
// Two ways of placing a tip.
// Free depth: each instrument pivots about its port and its tip is a point in space that touches tissue only when it
// is brought there. The mouse swings the instrument and the wheel slides it along its shaft. A hand moves the tip
// right, up and into the picture, as a robot console does, and the instrument pivots and slides to follow.
// Auto depth: the tip rides whatever tissue lies under a pointer on the screen.
// Which applies: the mouse has a switch (free depth unless Auto depth is on). Hands have free depth when two cameras
// follow them, since depth needs a second view; with one camera they have auto depth.
// CONTACT: how close counts as touching. STOP: how far tissue dents before it stops the instrument; HARD: pressing
// hard. BACK: how far behind the tip a surface still counts as what the tip is on.
const DEPTH = { auto: false, fulcrum: false, flip: false, wheel: 1, sens: 1, CONTACT: 0.22, STOP: 0.55, HARD: 0.4, BACK: 0.85 };
const tipZone = went => Math.min(4, DEPTH.BACK + 3 * went); // BACK, stretched by this frame's travel: a quick sweep still rides up over what it runs onto
// What the side of a shaft cannot sweep through: the pelvic wall and the large organs. Cords, folds of peritoneum,
// the adnexa and the cuff give way to it (a shaft pushes them aside), so they never hold an instrument up.
const SOLID = { wall: 1, iliac: 1, uterus: 1, bladder: 1, rectum: 1 };
function shaftBlocked(hits, upTo) { for (let i = 0; i < hits.length && hits[i].distance < upTo; i++) if (SOLID[hits[i].object.userData.ent] && shown(hits[i].object)) return true; return false; }
const DKEY = 'tlh.depth.v1';
const freeDepth = () => !CASE.pointer && (CTRL.mode === 'hands' ? !!HT.cal && HT.cal.n === 2 : !DEPTH.auto); // a case that only points at things (pointer) always has auto depth
function poseFromPoint(h, p) { h.dir.copy(p).sub(h.port); h.ins = h.dir.length(); h.dir.normalize(); }
function shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
const solidHit = h => shown(h.object) && !(h.object.material === MAT.bowl && peelAt(h.point) > 0.5); // a hit on something drawn: not on a hidden mesh, nor on peritoneum where a window has been opened in it
function routeMouse() { // mouse mode: the mouse drives the active hand; the other hand holds
  if (CTRL.mode !== 'mouse') return;
  const free = freeDepth();
  for (const h of HANDS) {
    h.ptr.on = h.key === ACTIVE && (free || INP.inside);
    if (h.ptr.on && !free) { h.ptr.x = INP.x; h.ptr.y = INP.y; h.ptr.ndc.copy(INP.ndc); }
  }
}
function fillPick(h, hit) {
  const P = h.pick;
  P.hit = !!hit;
  if (!hit) { P.mesh = null; P.ent = null; P.side = null; return; }
  const o = hit.object, ud = o.userData;
  P.mesh = o; P.ent = ud.entAt ? ud.entAt(hit.face) : ud.ent; P.side = ud.sideAt ? ud.sideAt(hit.face) : ud.side; P.piece = ud.piece || null; P.dist = hit.distance; // entAt, sideAt: a mesh that is one thing in one part and another in another, or lies on both sides
  P.point.copy(hit.point);
  P.normal.copy(hit.face.normal).transformDirection(o.matrixWorld);
  if (P.normal.dot(h.ray.direction) > 0) P.normal.negate();
  P.u = 0; P.v = 0;
  if (ud.tube) P.u = ud.tube.uAt(hit.face.a);
  else if (ud.strip) { const st = ud.strip.stAt(hit.face.a); if (ud.strip.map) { const m = ud.strip.map(st[0], st[1]); P.u = m[0]; P.v = m[1]; } else { P.u = st[0]; P.v = st[1]; } }
}
// The first thing drawn along a line, from `from` on. Where that is the skirt of a drape (the peritoneum sloping down
// beside what it covers), what is hit is the wall under the skirt, at the skirt's surface.
function firstShown(hits, from = 0) {
  let skirt = null;
  for (const h of hits) {
    if (h.distance < from || !solidHit(h)) continue;
    const d = h.object.userData.drape; if (d && !d.over(h.face)) { skirt = skirt || h; continue; }
    if (skirt && h.distance - skirt.distance < 0.6) { h.point.copy(skirt.point); h.distance = skirt.distance; }
    return h;
  }
  return null;
}
function doPick(h) { // auto depth: what lies under this hand's pointer
  let hit = null;
  if (h.ptr.on) { sight(RAY, h.ptr.ndc); h.ray.copy(RAY.ray); hit = firstShown(RAY.intersectObjects(PICKS, false)); }
  fillPick(h, hit);
}
// When a pointer is over a working point of the current step (an incision line, the cup rim), the tip rides that
// point rather than dropping through the opened tissue onto whatever lies behind it. Auto depth only. The hook and
// the suction tip always do; a step says which other instruments do at its own working points (snap). The bipolar
// also rides a bleeding point it is pointed at, so that it is not put on whatever lies behind a thin pedicle; where
// the bleeding point lies on the tissue the pointer is over, that tissue is still what the jaws are on.
const _sp = new V3(), _sb = new V3();
function snapPick(h) {
  if (!S.running || !h.ptr.on) return;
  const st = STEPS[S.step], inst = h.inst, P = h.pick;
  let bd = 0.2, bz = 0, found = false, on = false;
  const at = (p, bleeder) => {
    const d2 = h.ray.distanceSqToPoint(p); if (d2 >= bd) return;
    const depth = _sp.copy(p).sub(h.ray.origin).dot(h.ray.direction);
    if (P.hit && depth > P.dist + 0.35) return;
    bd = d2; bz = depth; found = true; on = bleeder && P.hit && P.dist - depth < 0.6;
  };
  if (st.targets && (inst === 'hook' || inst === 'suction' || (st.snap && st.snap.includes(inst)))) for (const p of st.targets()) at(p, false);
  if (inst === 'bipolar') for (const b of S.bleeders) at(b.pt(_sb), true);
  if (!found || on) return; // on: the bleeding point is on the surface already picked
  P.hit = true; P.mesh = null; P.ent = 'target'; P.side = null; P.piece = null; P.dist = bz;
  P.point.copy(h.ray.origin).addScaledVector(h.ray.direction, bz); P.normal.copy(h.ray.direction).negate();
}
const _cv = new V3(), _g = new V3(), _fr = new V3(), _fu = new V3(), _ft = new V3(), _fp = new V3(), _f0 = new V3(), _lv = new V3();
// ---------- working space ----------
// The tip stays in the cavity. It stops at the pelvic wall and slides along it, stays in the picture, and cannot be
// drawn back past the lens. Travel that a limit refuses is dropped, not stored, so reversing answers at once.
const WS = { LENS: 4.5, EDGE: 0.92, VIS: 4.5 };
function bowlClamp(p) { // keep p inside the pelvic wall: the wall's own cross-section at that depth
  p.z = clamp(p.z, -7.6, 21.5);
  const x = p.x, y = p.y - BOWL_YC; let th = Math.atan2(y, x), a = 1, b = 1;
  for (let it = 0; it < 2; it++) {
    const cs = Math.cos(th), sn = Math.sin(th), r = bowlR(p.z, Math.max(0, sn)), k = 1 + 0.07 * (fbm3(cs * 1.3 + 5, sn * 1.3 + 2, p.z * 0.16, 3) - 0.5);
    a = Math.max(0.4, r[0] * k); b = Math.max(0.4, r[1] * k); th = Math.atan2(y / b, x / a);
  }
  const rho = Math.hypot(x / a, y / b);
  if (rho > 1) { p.x = x / rho; p.y = BOWL_YC + y / rho; }
}
function inBowl(x, y, z) { // inside the wall's nominal cross-section (no surface ripple): quick enough to march along a shaft
  y -= BOWL_YC; let th = Math.atan2(y, x), a = 1, b = 1;
  for (let it = 0; it < 2; it++) { const r = bowlR(z, Math.max(0, Math.sin(th))); a = Math.max(0.4, r[0]); b = Math.max(0.4, r[1]); th = Math.atan2(y / b, x / a); }
  return (x / a) * (x / a) + (y / b) * (y / b) < 1;
}
// The ports lie outside the pelvic wall, so a shaft comes in through the wall. How much of the instrument, back from
// its tip at p, is inside the cavity where it can be seen?
function shaftShown(h, p) {
  const P = h.port, dx = p.x - P.x, dy = p.y - P.y, dz = p.z - P.z, L = Math.hypot(dx, dy, dz), N = 20;
  let t0 = 0, t1 = 1;
  for (let i = 0; i <= N; i++) { const t = i / N; if (inBowl(P.x + dx * t, P.y + dy * t, P.z + dz * t)) { t1 = t; t0 = Math.max(0, (i - 1) / N); break; } if (i === N) return 0; }
  for (let i = 0; i < 4; i++) { const t = (t0 + t1) / 2; if (inBowl(P.x + dx * t, P.y + dy * t, P.z + dz * t)) t1 = t; else t0 = t; }
  return (1 - t1) * L;
}
function limitTip(h, from, to) { // `to` is where the tip is asked to go from `from`; moved to the nearest place it may be
  _lv.copy(to);
  // not back past the lens
  const d0 = _g.copy(from).sub(camera.position).dot(_cv), d1 = _g.copy(to).sub(camera.position).dot(_cv), floor = Math.min(WS.LENS, d0);
  if (d1 < floor) to.addScaledVector(_cv, floor - d1);
  // not out of the picture: slide along its edge instead
  _fp.copy(from).project(camera); const bx = Math.max(WS.EDGE, Math.abs(_fp.x)), by = Math.max(WS.EDGE, Math.abs(_fp.y));
  _fp.copy(to).applyMatrix4(camera.matrixWorldInverse);
  const pe = camera.projectionMatrix.elements, w = -_fp.z, nx = (_fp.x * pe[0]) / w, ny = (_fp.y * pe[5]) / w;
  if (w > 0 && (Math.abs(nx) > bx || Math.abs(ny) > by)) { _fp.x = (clamp(nx, -bx, bx) * w) / pe[0]; _fp.y = (clamp(ny, -by, by) * w) / pe[5]; to.copy(_fp).applyMatrix4(camera.matrixWorld); }
  // not through the pelvic wall
  bowlClamp(to);
  // not so far to its own side that the instrument is lost in the wall it comes through. This one is not put right
  // here (false): the caller gives up the sideways part of the move, or brings the tip toward the midline.
  const ok = shaftShown(h, to) >= Math.min(WS.VIS, shaftShown(h, from)) - 0.02;
  if (!ok || _lv.distanceToSquared(to) > 0.0009) h.limT = 0.3;
  return ok;
}
// A move with no sideways part that would still lose the shaft in the wall (drawing the instrument out, mostly):
// the tip is brought toward the midline as it goes. A limit may hold the tip back, never throw it.
function towardMidline(h, from, to) {
  const need = Math.min(WS.VIS, shaftShown(h, from)), sx = h.port.x > 0 ? 1 : -1, x1 = to.x; let lo = 0, hi = 4;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; to.x = x1 - sx * m; if (shaftShown(h, to) >= need) hi = m; else lo = m; }
  if (hi > 6 * _lv.distanceTo(from) + 0.05) to.copy(from); else to.x = x1 - sx * hi;
}
// Free depth: apply this frame's travel to the pose. Travel across the picture is scaled by the tip's distance from
// the lens so the tip keeps pace with the mouse or hand at any zoom. The mouse swings the instrument about its port
// at a fixed insertion (with the fulcrum effect on, opposite to the mouse, as with a real handle); the wheel changes
// the insertion. A hand moves the tip itself (cart): right, up and into the picture, and the pose follows.
function freeDrive(h) {
  const c = h.cmd;
  if ((c.dx || c.dy || c.dv || c.dz) && h.exch <= 0) {
    camera.getWorldDirection(_cv);
    _f0.copy(h.port).addScaledVector(h.dir, h.ins);
    const depth = Math.max(2, _g.copy(_f0).sub(camera.position).dot(_cv));
    const k0 = ((2 * depth * Math.tan((camera.fov * DEG) / 2)) / VH) * DEPTH.sens, k = k0 * (DEPTH.fulcrum && !c.cart ? -1 : 1);
    _fr.setFromMatrixColumn(camera.matrixWorld, 0); _fu.setFromMatrixColumn(camera.matrixWorld, 1);
    // Tissue under the tip gives as far as STOP and no further: a push is cut short there, so no travel is stored up
    // to be taken back before the tip answers. A hand's push goes into the picture, but against tissue it goes along
    // the instrument, the way the tissue pushes back, so that pushing on does not walk the tip sideways.
    const room = h.touch ? Math.max(0, DEPTH.STOP - h.press) : 99;
    const aim = dx => {
      _ft.copy(_f0).addScaledVector(_fr, dx * k).addScaledVector(_fu, -c.dy * k);
      if (!c.cart) _ft.sub(h.port).setLength(clamp(h.ins + Math.min(c.dz, room), 3, 34)).add(h.port);
      else if (h.touch) _ft.addScaledVector(h.dir, Math.min(c.dv * k0, room)); else _ft.addScaledVector(_cv, c.dv * k0);
      return limitTip(h, _f0, _ft);
    };
    // at the wall an instrument comes in through, the sideways part of a move is cut short and the rest kept
    if (!aim(c.dx)) {
      let t = 0; if (c.dx) for (let lo = 0, hi = 1, i = 0; i < 5; i++) { const m = (lo + hi) / 2; if (aim(c.dx * m)) t = lo = m; else hi = m; }
      if (!aim(c.dx * t)) towardMidline(h, _f0, _ft);
    }
    // The side of the shaft cannot sweep through the pelvic wall or a large organ. A move that would bring one
    // across the shaft behind the tip keeps only its travel along the instrument. An organ already across the
    // shaft (it moved there) is left alone.
    if (!h.cross) {
      const L = _g.copy(_ft).sub(h.port).length(), went = _f0.distanceTo(_ft); RAY.set(h.port, _g.divideScalar(L));
      if (shaftBlocked(RAY.intersectObjects(PICKS, false), L - tipZone(went))) {
        const d = _g.copy(_ft).sub(_f0).dot(h.dir); _ft.copy(_f0).addScaledVector(h.dir, d);
        if (!limitTip(h, _f0, _ft)) towardMidline(h, _f0, _ft); h.limT = 0.3;
      }
    }
    poseFromPoint(h, _ft); h.ins = clamp(h.ins, 3, 34); h.went = _f0.distanceTo(_ft);
  } else h.went = 0;
  c.dx = c.dy = c.dz = c.dv = 0; c.cart = false;
}
// Free depth: the first tissue along the shaft, from just behind the tip onward, is what the tip meets. Short of it
// the instrument touches nothing. At it the tip is in contact. Pushed further, the tip dents the tissue, which
// then stops it: the tip is always where the hand or mouse has put it, with no hidden travel to take up before
// it answers. A structure across the shaft further back never pulls the tip back to itself: the shaft passes
// through it (a cord or fold, which really would be pushed aside, or an organ that has moved onto the shaft).
function freePick(h, dt) {
  const P = h.pick, A = h.ahead;
  RAY.set(h.port, h.dir);
  const hits = RAY.intersectObjects(PICKS, false), from = h.ins - tipZone(h.went), hit = firstShown(hits, from);
  h.cross = shaftBlocked(hits, from);
  h.ray.origin.copy(h.port); h.ray.direction.copy(h.dir);
  fillPick(h, hit);
  A.hit = !!hit; A.dist = hit ? hit.distance : 99;
  h.limT = Math.max(0, h.limT - dt);
  if ((h.hidT -= dt) <= 0) { // now and then: has the tip gone behind tissue, as the camera sees it?
    h.hidT = 0.12; _g.copy(h.tip).sub(camera.position); const dd = _g.length(); RAY.set(camera.position, _g.normalize());
    const f = firstShown(RAY.intersectObjects(PICKS, false)); h.hid = !!f && dd - f.distance > 0.9;
  }
  let press = h.ins - A.dist;
  // An instrument that is working on tissue holds what it has: as the tissue shrinks under the heat, or the hand
  // trembles, the tip stays on it. Drawing the hand clearly away still lets go.
  if (h.firing && h.touch && h.inst !== 'suction' && A.hit && press < 0 && press > -0.5) { const s = Math.min(-press, 1.5 * dt); h.ins += s; press += s; }
  h.touch = A.hit && press > -(h.touch ? DEPTH.CONTACT + 0.08 : DEPTH.CONTACT); // a little slack once in contact, so tremor does not make and break it
  if (press > DEPTH.STOP) h.ins = A.dist + DEPTH.STOP; // tissue that moves onto the tip pushes it back
  h.press = clamp(press, 0, DEPTH.STOP);
  if (hit) h.surf.copy(hit.point);
  if (!h.touch) { P.hit = false; P.ent = null; P.side = null; P.mesh = null; }
  // the label and contact marker sit at the tip
  _fp.copy(h.port).addScaledVector(h.dir, h.ins).project(camera);
  h.ptr.ndc.set(_fp.x, _fp.y); h.ptr.x = (_fp.x * 0.5 + 0.5) * VW; h.ptr.y = (-_fp.y * 0.5 + 0.5) * VH;
  if (h.press > DEPTH.HARD && S.running && !h.grab) { h.pressT += dt; if (h.pressT > 1.2) { h.pressT = 0; hint('press', 'You are pressing the instrument into tissue. Back it out a little.'); } } else h.pressT = Math.max(0, h.pressT - dt);
}
function updateHands(dt) {
  const free = freeDepth();
  for (let i = 0; i < HANDS.length; i++) {
    const h = HANDS[i], act = h.ptr.on && S.running && !S.ended, P = h.pick;
    if (h.grab && h.grab.pull) {
      const pl = h.grab.pull;
      if (!act) { if (pl.keep) pl.off.lerp(_g.copy(pl.keep).clampLength(0, pl.max), 1 - Math.exp(-3 * dt)); } // a hand that holds and is not being driven keeps its traction: what it holds rises to `keep` as it is let go
      else { pl.keep = null;
        if (free) { // the held tissue follows the tip, up to its stretch; past that the instrument is held back
          _g.copy(h.port).addScaledVector(h.dir, h.ins).sub(pl.nat);
          if (_g.length() > pl.max) { _g.setLength(pl.max); poseFromPoint(h, _ft.copy(pl.nat).add(_g)); }
        } else {
          camera.getWorldDirection(_cv);
          const den = h.ray.direction.dot(_cv), tt = _g.copy(pl.nat).sub(h.ray.origin).dot(_cv) / (den || 1);
          _g.copy(h.ray.origin).addScaledVector(h.ray.direction, tt).sub(pl.nat); if (pl.slip) _g.add(pl.slip); _g.clampLength(0, pl.max); // slip: how far the held tissue has moved in the jaws' frame on its own account
        }
        pl.off.lerp(_g, 1 - Math.exp(-14 * dt));
      }
      h.goal.copy(pl.nat).add(pl.off); h.tip.copy(h.goal);
    } else if (free) {
      if (h.exch <= 0) h.goal.copy(h.port).addScaledVector(h.dir, h.ins);
    } else if (act && h.exch <= 0) {
      if (P.hit) { h.surf.copy(P.point).addScaledVector(P.normal, 0.1); h.depth = P.dist; }
      else h.surf.copy(h.ray.origin).addScaledVector(h.ray.direction, h.depth);
      // The tip pulls back at once but only advances deeper at a finite speed, slower still with energy on:
      // slipping off the edge of a structure must not drop the instrument straight onto whatever lies behind it.
      const dG = h.surf.distanceTo(h.ray.origin), dP = h.goal.distanceTo(h.ray.origin), lim = (h.firing ? 2.5 : 12) * dt;
      if (dG > dP + lim) h.goal.copy(h.ray.origin).addScaledVector(h.ray.direction, dP + lim); else h.goal.copy(h.surf);
    }
    const r = 1 - Math.exp(-(free ? 30 : 20) * dt); h.tip.lerp(h.goal, r);
    const held = !!(h.grab && h.grab.pull);
    h.near = held || (free ? h.touch : h.tip.distanceTo(h.surf) < 0.7);
    // tissue under a pressing tip dents; a held or absent contact does not
    const dent = free && h.touch && !held && h.exch <= 0 ? h.press : 0;
    DENT.pos.value[i].set(h.surf.x, h.surf.y, h.surf.z, dent); DENT.dir.value[i].copy(h.dir);
    if (!free) { poseFromPoint(h, h.tip); h.touch = h.near; h.press = 0; } // keep the pose current so switching modes is seamless
    let retract = 0;
    if (h.exch > 0) {
      h.exch -= dt / 0.55;
      if (h.exch <= 0.5 && h.exchTo) { h.sub[h.inst].g.visible = false; h.inst = h.exchTo; h.exchTo = null; h.sub[h.inst].g.visible = true; h.openGoal = 0.7; }
      retract = Math.sin(Math.PI * clamp(1 - h.exch, 0, 1)) * 15;
    }
    const sub = h.sub[h.inst], gape = sub.gape || GAPE;
    _g.copy(h.port).sub(h.tip).normalize();
    h.grp.position.copy(h.tip).addScaledVector(_g, retract);
    if (h.sweep) { const w = h.sweep; w.t += dt / w.T; if (w.t >= 1) h.sweep = null; else h.grp.position.add(w.at(_sw).sub(w.base)).addScaledVector(w.dir, w.len * Math.sin(2 * Math.PI * w.n * w.t) * Math.sin(Math.PI * w.t)); } // the brushing the instrument does by itself (see sweepWith)
    h.open = damp(h.open, h.sweep ? 0.06 : h.firing && sub.fire != null ? sub.fire : h.openGoal, 16, dt);
    for (const piv of sub.jaws) piv.rotation.x = piv.userData.sg * h.open * gape[piv.userData.sg > 0 ? 0 : 1]; // each jaw swings away from the other, its meeting face still toward it
    if (sub.pose) sub.pose(h, dt); else h.grp.lookAt(h.port);
    if (sub.needle) { h.roll = Math.max(0, h.roll - dt / 0.45); sub.needle.rotation.z = -Math.sin(Math.PI * h.roll) * 2.2; }
  }
}
// The instrument in this hand works by itself for T seconds, jaws closed: it goes with the moving point `at` (the tissue
// it is pushing) and brushes n times from side to side along dir, up to len cm each way. Display only: the tip the
// rules see stays where the trainee holds it.
function sweepWith(h, at, dir, len, T, n) { h.sweep = { t: 0, T, len, n, at, base: at(new V3()), dir: dir.clone().normalize() }; }
const _sw = new V3();
function setInst(k, type) {
  const h = HAND[k];
  if (h.inst === type || h.exch > 0 || !S.running) return;
  if (h.grab) releaseGrab(h);
  h.firing = false; h.exch = 1; h.exchTo = type; S.stats.exchanges++; stopSustain();
  uiDirty();
}
function setActive(k) {
  if (ACTIVE === k) return;
  if (CTRL.mode === 'mouse') { HAND[ACTIVE].firing = false; stopSustain(); }
  ACTIVE = k; uiDirty();
}

// ---------- audio ----------
const AU = { ctx: null, on: true, sus: {} };
function auInit() {
  if (AU.ctx) return;
  try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.55; AU.master.connect(AU.ctx.destination); } catch (e) { AU.ctx = null; }
}
function tone(freq, dur, type, vol, delay) {
  if (!AU.ctx || !AU.on) return;
  const t0 = AU.ctx.currentTime + (delay || 0), o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
  o.type = type || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || 0.08, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g); g.connect(AU.master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function sustain(key, freq, type, vol) {
  if (!AU.ctx || !AU.on) return;
  let n = AU.sus[key];
  if (!n) {
    n = { g: AU.ctx.createGain() }; n.g.gain.value = 0; n.g.connect(AU.master);
    if (type === 'noise') {
      const len = AU.ctx.sampleRate, buf = AU.ctx.createBuffer(1, len, len), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      n.o = AU.ctx.createBufferSource(); n.o.buffer = buf; n.o.loop = true;
      const f = AU.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; n.o.connect(f); f.connect(n.g);
    } else { n.o = AU.ctx.createOscillator(); n.o.type = type; n.o.connect(n.g); }
    n.o.start(); AU.sus[key] = n;
  }
  if (n.o.frequency) n.o.frequency.value = freq;
  n.g.gain.setTargetAtTime(vol, AU.ctx.currentTime, 0.02); n.live = 2;
}
function stopSustain() { if (!AU.ctx) return; for (const k in AU.sus) AU.sus[k].g.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.03); }
function tickAudio() { if (!AU.ctx) return; for (const k in AU.sus) { const n = AU.sus[k]; if (n.live > 0 && --n.live === 0) n.g.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.03); } }
const sfx = {
  sealDone: () => { tone(880, 0.12, 'sine', 0.09); tone(880, 0.14, 'sine', 0.09, 0.16); },
  cut: () => { tone(180, 0.05, 'square', 0.07); tone(1400, 0.03, 'square', 0.03, 0.01); },
  ok: () => { tone(660, 0.12, 'sine', 0.06); tone(990, 0.2, 'sine', 0.06, 0.1); },
  warn: () => { tone(520, 0.14, 'triangle', 0.09); tone(390, 0.22, 'triangle', 0.09, 0.15); },
  alarm: () => { for (let i = 0; i < 3; i++) { tone(740, 0.13, 'square', 0.06, i * 0.3); tone(520, 0.13, 'square', 0.06, i * 0.3 + 0.14); } },
  bite: () => tone(300, 0.06, 'triangle', 0.06), click: () => tone(1200, 0.03, 'square', 0.025)
};

// ---------- effects: smoke, steam, sparks, blood, burn marks ----------
const FX = { puff: [], blood: [], spark: [], blob: [], trail: [], pi: 0, bi: 0, si: 0, trailT: 0 };
// how brightly the scope lights a point: smoke and blood in the air are lit like everything else
const litAt = p => clamp(Math.pow(LIGHT.ref / Math.max(1.5, p.distanceTo(camera.position)), LIGHT.decay), 0.04, 5);
(function () {
  const N = 128, cv = mkCanvas(N), g = cv.getContext('2d'), img = g.createImageData(N, N), n = fbmTile(4, 4, 77);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // a soft, ragged puff
    const r = Math.hypot(x / N - 0.5, y / N - 0.5) * 2, a = clamp((1 - sstep(0.1, 1, r)) * (0.2 + 1.5 * n(x / N, y / N)), 0, 1), i = (y * N + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  const pt = new THREE.CanvasTexture(cv), dt = dotTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const spr = (map, extra) => { const s = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map, transparent: true, depthWrite: false, opacity: 0 }, extra))); s.visible = false; scene.add(s); return { s, life: 0, v: new V3() }; };
  for (let i = 0; i < 60; i++) FX.puff.push(spr(pt));
  for (let i = 0; i < 90; i++) FX.blood.push(spr(dt));
  for (let i = 0; i < 28; i++) FX.spark.push(spr(dt, { blending: THREE.AdditiveBlending }));
  for (let i = 0; i < 5; i++) { // a bleeding point: a welling bead of blood and the trickle running down from it
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), MAT.bloodWet); m.visible = false; scene.add(m); FX.blob.push(m);
    const t = new Tube(14, 6, MAT.bloodWet, 1, 1); t.mesh.visible = false; scene.add(t.mesh); FX.trail.push({ t, arr: vecArr(14), n: 0 });
  }
})();
function emitPuff(p, steam) { // steam: white, quick, from tissue being desiccated. Otherwise smoke: greyer, slower, lingers.
  const f = FX.puff[FX.pi++ % FX.puff.length];
  f.s.position.copy(p); f.s.visible = true; f.life = 1; f.steam = steam; f.dur = steam ? 0.8 + Math.random() * 0.4 : 2.2 + Math.random();
  f.v.set((Math.random() - 0.5) * (steam ? 2.6 : 0.9), (steam ? 2.0 : 0.9) + Math.random(), 0.3 + Math.random() * 0.9);
  f.s.material.rotation = Math.random() * TAU; f.s.scale.setScalar(0.2);
}
function emitSpark(p) {
  const f = FX.spark[FX.si++ % FX.spark.length];
  f.s.position.set(p.x + (Math.random() - 0.5) * 0.16, p.y + (Math.random() - 0.5) * 0.16, p.z + (Math.random() - 0.5) * 0.16);
  f.s.visible = true; f.life = 1; f.dur = 0.05 + Math.random() * 0.1; f.s.scale.setScalar(0.1 + Math.random() * 0.26);
  f.s.material.color.setRGB(18, 10 + 5 * Math.random(), 3);
}
function emitBlood(p, speed) {
  const f = FX.blood[FX.bi++ % FX.blood.length];
  f.s.position.copy(p); f.s.visible = true; f.life = 1; f.v.set((Math.random() - 0.5) * speed * 0.7, speed * (0.5 + Math.random() * 0.5), speed * (0.25 + Math.random() * 0.5)); f.s.scale.setScalar(0.1 + Math.random() * 0.1);
}
const _bp = new V3(), _bq = new V3(), _bc = new V3(), _b1 = new V3(), _b2 = new V3(), _b3 = new V3(), _bn = new V2(), RAYB = new THREE.Raycaster();
// the visible surface in front of world point p, if it lies within maxD of p
function surfaceNear(p, maxD, out) {
  _bq.copy(p).project(camera); if (_bq.z > 1 || Math.abs(_bq.x) > 1.05 || Math.abs(_bq.y) > 1.05) return false;
  sight(RAYB, _bn.set(_bq.x, _bq.y));
  const hits = RAYB.intersectObjects(PICKS, false);
  for (let i = 0; i < hits.length; i++) if (shown(hits[i].object)) { if (hits[i].point.distanceTo(p) > maxD) return false; out.copy(hits[i].point); return true; }
  return false;
}
// Blood runs downhill: step down from the bleeding point, each time dropping back onto the surface seen there.
function bloodPath(b, tr) {
  const p0 = b.pt(_bp);
  if (!b.surf) b.surf = new V3();
  if (!surfaceNear(p0, 1.2, b.surf)) b.surf.copy(p0);
  _bc.copy(camera.position).sub(b.surf).normalize();
  tr.arr[0].copy(b.surf).addScaledVector(_bc, 0.03); tr.n = 0;
  _b1.copy(b.surf);
  for (let i = 1; i < tr.arr.length; i++) {
    _b2.copy(_b1); _b2.y -= 0.4;
    if (!surfaceNear(_b2, 1.3, _b3) || _b3.y > _b1.y + 0.05) break;
    _b1.copy(_b3); tr.arr[i].copy(_b1).addScaledVector(_bc, 0.03); tr.n = i;
  }
  for (let i = tr.n + 1; i < tr.arr.length; i++) tr.arr[i].copy(tr.arr[tr.n]);
  b.surf.addScaledVector(_bc, 0.05);
}
function updateFX(dt, time) {
  for (const f of FX.puff) if (f.life > 0) {
    f.life -= dt / f.dur; f.s.position.addScaledVector(f.v, dt); f.v.multiplyScalar(Math.exp(-1.1 * dt));
    const age = 1 - Math.max(0, f.life), l = litAt(f.s.position);
    f.s.scale.setScalar(f.steam ? 0.2 + 1.3 * age : 0.3 + 2.6 * Math.sqrt(age));
    f.s.material.opacity = (f.steam ? 0.34 : 0.2) * Math.max(0, f.life) * Math.min(1, age / 0.12);
    if (f.steam) f.s.material.color.setRGB(0.95 * l, 0.96 * l, l); else f.s.material.color.setRGB(0.74 * l, 0.77 * l, 0.84 * l);
    if (f.life <= 0) f.s.visible = false;
  }
  for (const f of FX.spark) if (f.life > 0) { f.life -= dt / f.dur; f.s.material.opacity = Math.max(0, f.life); if (f.life <= 0) f.s.visible = false; }
  for (const f of FX.blood) if (f.life > 0) {
    f.life -= dt / 0.75; f.v.y -= 22 * dt; f.s.position.addScaledVector(f.v, dt); f.s.material.opacity = Math.min(1, f.life * 3);
    const l = litAt(f.s.position); f.s.material.color.setRGB(0.36 * l, 0.012 * l, 0.018 * l);
    if (f.life <= 0) f.s.visible = false;
  }
  for (let i = S.bleeders.length - 1; i >= 0; i--) {
    const b = S.bleeders[i]; b.t += dt;
    const vol = (b.rate * dt) / 60; S.ebl += vol; S.pool += vol;
    const p = b.surf || b.pt(_bp);
    if (b.arterial) { if (pulse(time) > 0.35) { emitBlood(p, 6 + Math.random() * 3); if (Math.random() < 0.5) emitBlood(p, 5); } }
    else if (Math.random() < 0.3 + b.rate / 160) emitBlood(p, 1.2 + b.rate / 60);
    if (b.auto && b.t > b.auto) { S.bleeders.splice(i, 1); logEvent('info', b.autoMsg || 'Bleeding controlled'); }
  }
  FX.trailT -= dt; const due = FX.trailT <= 0; if (due) FX.trailT = 0.3;
  for (let i = 0; i < FX.blob.length; i++) {
    const b = S.bleeders[i], m = FX.blob[i], tr = FX.trail[i];
    if (!b) { m.visible = false; tr.t.mesh.visible = false; continue; }
    if (due || !b.surf) bloodPath(b, tr);
    const r = (0.15 + Math.min(0.2, b.rate / 900)) * (1 + 0.22 * pulse(time)) * Math.min(1, 0.35 + b.t);
    m.visible = true; m.position.copy(b.surf); m.quaternion.copy(camera.quaternion); m.scale.set(r, r, r * 0.4);
    if (tr.n > 0) tr.t.set(tr.arr, 0, Math.min(1, b.t / 1.5) * (tr.n / (tr.arr.length - 1)), u => 0.085 - 0.04 * u, null); else tr.t.mesh.visible = false;
  }
  S.haze = Math.max(0, S.haze - dt * (HANDS.some(h => h.firing && h.inst === 'suction') ? 0.6 : 0.07));
  $('haze').style.opacity = (S.haze * 0.75).toFixed(3);
}
function addBleeder(pt, rate, arterial, label, extra) {
  const b = Object.assign({ pt, rate, arterial: !!arterial, seal: 0, t: 0, label }, extra || {});
  S.bleeders.push(b); return b;
}
// Burn marks darken whatever is under them (they multiply it), so they sit correctly in light and in shadow.
function burnTex(hole) {
  const N = 64, cv = mkCanvas(N), g = cv.getContext('2d'), img = g.createImageData(N, N), n = fbmTile(5, 3, hole ? 91 : 83);
  const core = hole ? [22, 8, 8] : [70, 44, 28], rim = [226, 196, 150];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot(x / N - 0.5, y / N - 0.5) * 2 + (n(x / N, y / N) - 0.5) * 0.5, i = (y * N + x) * 4;
    const kr = 1 - sstep(0.55, 0.98, r), kc = 1 - sstep(hole ? 0.3 : 0.12, hole ? 0.75 : 0.62, r);
    for (let c = 0; c < 3; c++) img.data[i + c] = lerp(lerp(255, rim[c], kr * 0.8), core[c], kc);
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mulMat = (tex, off) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
const DECALS = [], decalGeo = new THREE.CircleGeometry(0.26, 14);
const decalMat = mulMat(burnTex(false), -3), holeMat = mulMat(burnTex(true), -4);
let lastDecal = new V3(1e3, 0, 0);
function addDecal(h, big) {
  const P = h.pick;
  if (!P.hit || !P.mesh || !['uterus', 'bladder', 'wall', 'rectum', 'bowel'].includes(P.ent)) return;
  if (!big && lastDecal.distanceTo(P.point) < 0.14) return;
  lastDecal.copy(P.point);
  const m = new THREE.Mesh(decalGeo, big ? holeMat : decalMat);
  m.position.copy(P.point).addScaledVector(P.normal, 0.025); m.lookAt(_bp.copy(m.position).add(P.normal)); m.rotateZ(Math.random() * TAU);
  m.scale.setScalar(big ? 2.2 : 0.8 + Math.random() * 0.5);
  scene.add(m); P.mesh.attach(m); DECALS.push(m);
  if (DECALS.length > 80) { const o = DECALS.shift(); o.parent && o.parent.remove(o); }
}

// ---------- events ----------
function fmtT(t) { const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
function logEvent(type, text) { text = say(text); S.events.push({ t: S.t, type, text }); toast(text, type); uiDirty(); }
let toastT = 0;
function toast(text, type) {
  const el = $('toast'); el.textContent = say(text); el.className = 'toast show ' + (type || 'info'); toastT = type === 'injury' ? 5 : 3.2;
}
const hintT = {};
function hint(key, text, type) { if ((hintT[key] || 0) > S.t) return; hintT[key] = S.t + 4; toast(text, type || 'tech'); }

// ---------- energy: hazards ----------
const HAZ = {
  ureter: { th: 0.45, text: k => 'Thermal injury to the ' + sideName(k) + ' ureter' },
  bladder: { th: 0.35, text: () => 'Bladder injury: energy applied to the bladder wall' },
  rectum: { th: 0.35, text: () => 'Thermal injury to the rectosigmoid' },
  iliac: { th: 0.3, text: (k, i) => 'Major vascular injury: ' + (i && i.name ? i.name : sideName(k) + ' external iliac vessels') }, // the plain pelvis has the external iliac vessels alone; the dressed one says which vessel
  ovary: { th: 0.9, text: k => 'Thermal injury to the ' + sideName(k) + ' ovary' },
  ip: { th: 1.3, text: k => sideName(k, true) + ' infundibulopelvic ligament coagulated: ovarian blood supply compromised' },
  tube: { th: 0.6, text: k => 'Thermal injury to the ' + sideName(k) + ' fallopian tube' } // only in a case that keeps a tube (CASE.spare: 1 for both sides, or the side)
};
const sideName = (k, cap) => (k === 'R' ? (cap ? 'Right' : 'right') : cap ? 'Left' : 'left');
function heatUp(h, type, k, dt, info) {
  const key = type + (k || '');
  if (S.injuries[key]) return;
  S.heat[key] = (S.heat[key] || 0) + dt * 1.5; // decays by 0.5/s below
  if (S.heat[key] >= HAZ[type].th) {
    S.injuries[key] = Object.assign({ t: S.t, type, side: k }, info || {});
    logEvent('injury', HAZ[type].text(k, info)); sfx.alarm();
    if (type === 'iliac') { const p = h.pick.point.clone(); addBleeder(o => o.copy(p), 420, true, 'iliac', { auto: 7, autoMsg: 'Pressure held on the vessel. In theatre: call for help, vascular surgery, prepare to convert.' }); }
    if (type === 'bladder' || type === 'rectum') addDecal(h, true);
  }
}
function thermal(h, dt, radius) {
  const P = h.pick;
  for (const k of ['R', 'L']) {
    const n = nearestOnArr(URETER[k].arr, h.tip), d = Math.max(0, n.d - 0.2);
    if (TRACK_URETER()) S.stats.minUreter[k] = Math.min(S.stats.minUreter[k], d);
    if (d < radius) heatUp(h, 'ureter', k, dt, { u: n.u });
    else if (d < 1.0 && !h.nearFlag) { h.nearFlag = true; S.stats.nearMiss++; logEvent('near', 'Energy within 1 cm of the ' + sideName(k) + ' ureter'); sfx.warn(); }
  }
  const e = P.ent;
  if (h.near && P.hit && CASE.heat && CASE.heat(h, dt, e, P.side)) return true; // tissue this case operates on: the case keeps its own account of it
  if (h.near && P.hit) {
    if (e === 'bladder') heatUp(h, 'bladder', '', dt * (h.inst === 'hook' ? 1 : 0.5));
    else if (e === 'rectum' || e === 'bowel') heatUp(h, 'rectum', '', dt); // small bowel above the brim is bowel like the rest
    else if (e === 'iliac') heatUp(h, 'iliac', P.side, dt);
    else if (AX.on && e in AX_GREAT) { const k = AX_GREAT[e] === 1 ? P.side : AX_GREAT[e], nm = ENT_NAME[e](k); heatUp(h, 'iliac', k, dt, { name: nm.charAt(0).toLowerCase() + nm.slice(1) }); }
    else if (e === 'ovary') heatUp(h, 'ovary', P.side, dt);
    else if (e === 'ip') heatUp(h, 'ip', P.side, dt);
    else if (e === 'ureter') heatUp(h, 'ureter', P.side, dt * 2, { u: P.u });
    else if (CASE.spare && (CASE.spare[e] === 1 || CASE.spare[e] === P.side)) heatUp(h, e, P.side, dt);
  }
  return false;
}
// Is this tip at working point p? Auto depth also accepts a pointer aimed at it from just short of it, since the tip
// is still travelling there. Free depth wants the tip itself there: touching tissue beside it, or within 6 mm of the
// point when there is nothing to touch (the same distance at which the guidance ring turns green).
function nearTarget(h, p, r) {
  const d = h.tip.distanceTo(p);
  if (freeDepth()) return d < r && (h.touch || d < 0.6);
  return d < r || (d < r + 1.6 && h.ptr.on && h.ray.distanceSqToPoint(p) < 0.2);
}
function nearestUreter(p) { let best = 99, bk = 'R'; for (const k of ['R', 'L']) { const d = Math.max(0, nearestOnArr(URETER[k].arr, p).d - 0.2); if (d < best) { best = d; bk = k; } } return { d: best, k: bk }; }
function controlBleeders(h, dt) {
  let any = false;
  for (let i = S.bleeders.length - 1; i >= 0; i--) {
    const b = S.bleeders[i];
    if (b.pt(_bp).distanceTo(h.tip) < 1.0) { any = true; b.seal += dt / 1.2; if (b.seal >= 1) { S.bleeders.splice(i, 1); logEvent('info', 'Bleeding controlled'); sfx.sealDone(); h.firing = false; stopSustain(); } } // the energy stops with the bleeding: what lies behind the point is not burned by a press held a moment too long
  }
  return any;
}

// ---------- energy: sealing and cutting pedicles ----------
const MESO_N = 4; // the bites in which a mesosalpinx is divided, from its fimbrial end to the cornu (mesoStep)
const SEALSPEC = {
  round: { w: 0.09, T: 1.9, lo: 0.2, hi: 0.8, flow: 18, base: 2, label: 'round ligament' },
  uo: { w: 0.02, T: 1.6, lo: 0.04, hi: 0.17, flow: 80, base: 4, label: 'utero-ovarian pedicle' }, // a jaw's width: this and the uterine vessels are sealed three times, side by side
  ua: { w: 0.03, T: 2.0, lo: 0.05, hi: 0.4, flow: 300, base: 6, arterial: true, label: 'uterine vessels' },
  card: { w: 0.1, T: 2.0, lo: 0.1, hi: 0.4, flow: 55, base: 4, label: 'cardinal ligament' },
  meso: { w: 0.5 / MESO_N, T: 1.3, lo: 0, hi: 1, flow: 28, base: 2, label: 'mesosalpinx' }, // a bite of it: one of MESO_N
  isth: { w: 0.045, T: 1.8, lo: 0.03, hi: 0.33, flow: 45, base: 2, label: 'tubal isthmus' }
};
function sealTarget(h) {
  const P = h.pick;
  if (!P.hit || !h.near) return null;
  let ent = P.ent;
  const side = P.side, want = STEPS[S.step].seal;
  if (!side) return null;
  if (want && (want.ent === 'meso' || want.ent === 'isth') && ent === 'tube' && side === want.side) ent = want.ent; // the tube stands for its mesosalpinx, or for its own isthmus
  if (!SEALSPEC[ent]) return null;
  if (!want || want.ent !== ent || want.side !== side) return { wrong: true, ent, side };
  const st = STEPS[S.step];
  return { ent, side, u: st.sealU ? st.sealU(P) : P.u, v: P.v, e: S.side[side][ent], spec: SEALSPEC[ent] }; // sealU: a step that is particular about where along its pedicle the jaws are
}
const PRESERVE = { wall: 1, bladder: 1, rectum: 1, ovary: 1, iliac: 1, ureter: 1, ip: 1, usl: 1 };
const covered = (e, u) => e.seals.some(z => Math.abs(u - z.u) <= z.w);
// the jaws are on a sealed, still undivided part of this step's pedicle
function canCleanCut(h) {
  if (h.inst !== 'bipolar' || h.exch > 0) return false;
  const tg = sealTarget(h);
  return !!tg && !tg.wrong && covered(tg.e, tg.u) && !(tg.e.cut && tg.ent !== 'meso');
}
const bladed = h => h.inst === 'bipolar' || !!h.sub[h.inst].snip; // has this hand an instrument that the cut key works?
const cutReady = h => { const st = STEPS[S.step]; return st.canCut ? st.canCut(h) : canCleanCut(h); }; // are this hand's jaws on a seal that this step lets it divide?
function bipolarTick(h, dt) {
  const P = h.pick;
  S.stats.energyTime += dt; S.haze = Math.min(0.6, S.haze + dt * 0.05);
  if (h.near && Math.random() < dt * 16) emitPuff(h.tip, true);
  const own = thermal(h, dt, 0.5);
  if (controlBleeders(h, dt)) { sustain('bip', 520, 'sine', 0.06); return; }
  const st = STEPS[S.step];
  if (st.bipolar && st.bipolar(h, dt)) return;
  const tg = sealTarget(h);
  if (!tg) { sustain('bip', 430, 'sine', 0.05); if (P.hit && h.near) { addDecal(h); if (PRESERVE[P.ent] && !own) S.stats.nonTarget += dt; } return; }
  if (tg.wrong) { sustain('bip', 430, 'sine', 0.05); hint('wrong', 'That ' + SEALSPEC[tg.ent].label + ' is not this step\'s target'); return; }
  const e = tg.e;
  if (e.cut && tg.ent !== 'meso') { sustain('bip', 430, 'sine', 0.05); return; }
  if (covered(e, tg.u)) { sustain('bip', 640, 'sine', 0.035); return; }
  if (e.act && e.act.by !== h.key && otherHand(h).firing && Math.abs(e.act.u - tg.u) > tg.spec.w * 1.1) return; // the other hand is mid-seal elsewhere on this pedicle
  if (!e.act || Math.abs(e.act.u - tg.u) > tg.spec.w * 1.1) e.act = { u: tg.u, w: tg.spec.w, p: e.act && Math.abs(e.act.u - tg.u) < tg.spec.w * 2 ? e.act.p * 0.5 : 0 };
  e.act.by = h.key;
  e.act.p += dt / tg.spec.T;
  sustain('bip', 440 + 190 * e.act.p, 'sine', 0.07);
  if (e.act.p >= 1) {
    e.seals.push({ u: e.act.u, w: e.act.w }); e.act = null; sfx.sealDone();
    toast((st.sealMsg && st.sealMsg()) || (CTRL.mode === 'hands' ? 'Seal complete. Relax, then pinch again on the sealed zone to fire the cut blade.' : 'Seal complete. Fire the cut blade (right-click or C) through the sealed zone.'), 'ok');
    st.onSeal && st.onSeal(tg);
  }
}
// A mesosalpinx is divided in MESO_N bites, taken in order from its fimbrial end. Is u within the bite that is next? If
// it is not, the page says which way to go. u has been through the step's sealU, which puts jaws that are within reach of
// the next bite on it.
function mesoInOrder(side, u) {
  const b = S.mesoBite[side], lo = 1 - (b + 1) / MESO_N, hi = 1 - b / MESO_N;
  if (u < lo) hint('mesoorder', b ? 'Take the bites in order: the next is beside the last one, toward the cornu' : 'Start at the fimbrial end and work toward the cornu');
  else if (u > hi) hint('mesoorder2', 'That part is already divided. Take the next bite toward the cornu.');
  return u >= lo && u <= hi;
}
// hand: fire that hand's blade. No argument: the cut key or button, which looks for a bipolar with tissue in its jaws.
function cutAction(hand) {
  if (!S.running || S.ended) return;
  if (STEPS[S.step].cut && STEPS[S.step].cut(hand)) return;
  const order = hand ? [hand] : CTRL.mode === 'mouse' ? [activeHand()] : [activeHand(), otherHand(activeHand())];
  const cands = order.filter(c => c.inst === 'bipolar' && c.exch <= 0);
  if (!cands.length) {
    if (order.some(c => c.inst === 'bipolar')) return;
    const sc = order.find(c => c.exch <= 0 && bladed(c)); // scissors: the blades close. Nothing in any case is cut that way yet.
    if (sc) { sfx.cut(); sc.open = 0; hint('snip', 'The blades close: a cold cut. Nothing here needs one.'); } else hint('cutinst', 'The cut blade is on the {bipolar}');
    return;
  }
  let h = null, tg = null, wrong = null;
  for (const c of cands) { const t = sealTarget(c); if (t && !t.wrong) { h = c; tg = t; break; } if (t && t.wrong) wrong = t; }
  if (!tg) { // no pointer on the tissue (mouse on the tray, or the hand on hold): the jaws are still clamped on the last seal
    const c = cands.find(c => !c.ptr.on), w = STEPS[S.step].seal, e = w && S.side[w.side][w.ent];
    if (c && e && e.seals.length && !(e.cut && w.ent !== 'meso')) { h = c; tg = { ent: w.ent, side: w.side, u: e.seals[e.seals.length - 1].u, v: 0.8, e, spec: SEALSPEC[w.ent], held: true }; }
  }
  if (!tg) { if (wrong) hint('wrong', 'That ' + SEALSPEC[wrong.ent].label + ' is not this step\'s target'); else hint('cutnone', 'Nothing in the jaws to divide here'); return; }
  const e = tg.e, sp = tg.spec, st = S.side[tg.side], sd = AN.side[tg.side];
  let q = covered(e, tg.u) ? 1 : e.act && Math.abs(e.act.u - tg.u) <= e.act.w ? e.act.p : 0;
  sfx.cut(); h.open = 0;
  const pt0 = (tg.held ? h.tip : h.pick.point).clone();
  if (tg.ent === 'meso') {
    if (S.mesoBite[tg.side] >= MESO_N || !mesoInOrder(tg.side, tg.u)) return;
    S.mesoBite[tg.side]++; st.meso.pGoal = S.mesoBite[tg.side] / MESO_N; st.meso.seals = []; st.meso.act = null;
    if (tg.v < 0.3 && h.pick.ent !== 'tube') logEvent('tech', 'Mesosalpinx taken close to the ovary: stay just under the tube to protect the ovarian arcade');
  } else {
    if (e.cut) return;
    e.cut = true; e.uc = clamp(tg.u, sp.lo, sp.hi);
    if (st.uo.cut && st.round.cut) st.roofCut = true; // with both pedicles divided the top of the broad ligament is open between them
    if (tg.ent === 'ua') { const pp = sampleArr(sd.cur.ua, e.uc, new V3()); S.stats['uaDist' + tg.side] = nearestUreter(pp).d; if (tg.u > 0.32) logEvent('tech', 'Uterine pedicle taken lateral to the uterine margin: closer to the ureter'); startRelease(sd, 'ua'); }
    if (tg.ent === 'card') startRelease(sd, 'card');
    if (tg.ent === 'round' && (tg.u < 0.25 || tg.u > 0.75)) logEvent('tech', tg.u < 0.25 ? 'Round ligament divided close to the cornu: expect back-bleeding from the ascending uterine branches' : 'Round ligament divided far laterally, near the internal ring and iliac vessels');
  }
  S.ebl += sp.base * (0.6 + Math.random() * 0.8);
  if (q < 0.999) {
    S.stats.unsealedCuts++;
    const key = tg.ent, side = tg.side, uc = tg.ent === 'meso' ? 0 : e.uc;
    const getter = o => {
      const sdd = AN.side[side], stt = S.side[side];
      if (key === 'round') { const G = stt.rel.upper ? stt.rel.upper.lat : sdd.cur; return sampleArr(G.round, uc + 0.08, o); }
      if (key === 'uo') { const G = stt.rel.upper ? stt.rel.upper.lat : sdd.cur; return sampleArr(G.ridge, uc + 0.04, o); }
      if (key === 'ua') { const G = stt.rel.ua ? stt.rel.ua.lat : sdd.cur; return sampleArr(G.ua, uc + 0.06, o); }
      if (key === 'card') { const G = stt.rel.card ? stt.rel.card.lat : sdd.cur; return sampleArr(G.ua, uc + 0.1, o).lerp(sampleArr(G.cardLow, uc + 0.1, _g), 0.5); }
      if (key === 'isth') return sampleArr(sdd.cur.tubeAtt, Math.max(0.02, uc - 0.03), o); // the stump on the cornu
      return o.copy(pt0);
    };
    addBleeder(getter, sp.flow * (1 - q), sp.arterial, sp.label);
    logEvent('bleed', (q > 0.05 ? 'Incomplete seal' : 'No seal') + ' on the ' + sp.label + ': bleeding. Control it with the {bipolar} on the bleeding point.');
    sfx.warn();
  }
  STEPS[S.step].onCut && STEPS[S.step].onCut(tg);
  uiDirty();
}

// ---------- monopolar hook, suction, grasper ----------
function hookTick(h, dt) {
  const P = h.pick;
  S.stats.energyTime += dt; S.haze = Math.min(0.6, S.haze + dt * 0.09);
  if (h.near) { if (Math.random() < dt * 11) emitPuff(h.tip, false); if (Math.random() < dt * 40) emitSpark(h.tip); if (Math.random() < dt * 25) emitSpark(h.tip); }
  sustain('mono', 310, 'sawtooth', 0.022);
  thermal(h, dt, 0.35);
  const st = STEPS[S.step];
  if (st.hook && st.hook(h, dt)) return;
  if (P.hit && h.near) {
    if (SEALSPEC[P.ent] || P.ent === 'tube') hint('hookped', 'Vascular pedicle: seal it with the {bipolar} rather than the {hook}');
    else { addDecal(h); if (PRESERVE[P.ent]) S.stats.nonTarget += dt; }
  }
}
function suctionTick(h, dt) {
  sustain('suc', 900, 'noise', 0.035);
  if (S.pool > 0 && POOL.visible && h.tip.y < poolTop(h.tip.z) + 1.0 && (!CASE.poolTilt || poolDepthAt(h.tip.x, h.tip.z) > 0)) S.pool -= Math.min(S.pool, clamp(1.2 * S.pool, 3, 28) * dt); // a tip at the blood takes it: a large pool fast, the last few millilitres in about a second
  if (CASE.suction) CASE.suction(h, dt);
  const st = STEPS[S.step];
  if (st.blunt) st.blunt(h, dt);
}
function releaseGrab(h) {
  const g = h.grab;
  if (g && g.pull) {
    const i = S.pulls.indexOf(g.pull); if (i >= 0) S.pulls.splice(i, 1);
    const sp = g.pull.curve === 'tube' && S.side[g.side].spec; if (sp) sp.off.add(g.pull.off); // a tube cut free stays where it is let go
  }
  h.grab = null; h.openGoal = 0.7;
  if (g && g.onRelease) g.onRelease(h);
}
function graspOn(h) {
  const P = h.pick;
  sfx.click();
  const map = { round: 'round', tube: 'tube', uo: 'ridge', ip: 'ridge', ovary: 'ridge' };
  if (P.hit && h.near && P.ent === 'uterus' && S.colpDone && S.specimen === 'in') { deliverSpecimen(); return; }
  if (P.hit && h.near && CASE.bite) CASE.bite(h); // the jaws have closed on something the case has a view about
  h.openGoal = 0.02;
  if (P.hit && h.near && P.mesh === VUF.lo.mesh && VUF.cut(P.u) > 0.5) { // the cut edge of the bladder's peritoneum: lifted, the flap goes with the jaws (vufFrame)
    const pull = { curve: 'flap', u: P.u, v: Math.min(P.v, 0.5), off: new V3(), nat: P.point.clone(), max: 1.4 };
    S.pulls.push(pull); h.grab = { pull, ent: 'vuf', side: P.u >= 0.5 ? 'R' : 'L' }; S.stats.traction++;
  } else if (P.hit && h.near && map[P.ent] && P.side && !S.side[P.side].rel.upper && !(P.ent === 'tube' && S.side[P.side].tubeGoal > 0)) {
    const side = P.side, pull = { curve: map[P.ent], s: AN.side[side].s, u: P.ent === 'ovary' ? 0.4 : clamp(P.u, 0.08, 0.92), off: new V3(), nat: P.point.clone(), max: P.ent === 'tube' && S.side[side].spec ? 99 : 1.6 }; // max: how far it stretches
    if (P.ent === 'ovary') pull.gp = P.point.clone().sub(sampleArr(AN.side[side].cur.ridge, 0.4, _g)); // held where the jaws closed, not at its ligament
    S.pulls.push(pull); h.grab = { pull, ent: P.ent, side }; S.stats.traction++;
    if (CASE.grasped) CASE.grasped(h);
  } else h.grab = { pull: null };
}
function dropGrabsOnSide(side) { for (const h of HANDS) if (h.grab && h.grab.side === side) releaseGrab(h); }

// A press is a mouse click or a pinch. With the mouse the grasper toggles; with hand control it holds while pinched.
// The tenaculum has a ratchet, so it toggles either way.
function primaryDown(h) {
  if (!S.running || S.ended || h.exch > 0) return;
  if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume();
  const st = STEPS[S.step]; stepPressed = true;
  if (st.click && st.click(h)) return;
  if (h.inst === 'grasper') { if (h.grab) { if (CTRL.mode === 'mouse') { releaseGrab(h); sfx.click(); } } else graspOn(h); }
  else if (h.inst === 'tenaculum') { if (h.grab) { releaseGrab(h); sfx.click(); } else if (!(CASE.clamp && CASE.clamp(h))) hint('tenac', 'The tenaculum is for holding a fibroid'); }
  else if (h.inst === 'needle') hint('needle', CASE.needleHint);
  else if (h.inst === 'bipolar' && CTRL.mode === 'hands' && S.t - h.lastUp > 0.25 && cutReady(h)) cutAction(h);
  else { h.firing = true; h.nearFlag = false; if (h.inst === 'bipolar' || h.inst === 'hook') S.stats.activations++; }
}
function primaryUp(h) {
  h.lastUp = S.t;
  if (h.firing) { h.firing = false; stopSustain(); }
  if (CTRL.mode === 'hands' && h.inst === 'grasper' && h.grab) { releaseGrab(h); sfx.click(); }
}
function actionTick(dt) {
  for (const h of HANDS) if (h.firing && h.exch <= 0) {
    if (h.inst === 'bipolar') bipolarTick(h, dt);
    else if (h.inst === 'hook') hookTick(h, dt);
    else if (h.inst === 'suction') suctionTick(h, dt);
    else if (h.inst === 'inject' && !(STEPS[S.step].inject && STEPS[S.step].inject(h, dt))) hint('inj', 'Nothing to inject here');
  }
  for (const k in S.heat) S.heat[k] = Math.max(0, S.heat[k] - dt * 0.5);
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').className = 'toast'; }
  tickAudio();
}
