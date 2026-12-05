// ---------- the cases ----------
// A case is its steps (each with its own targets, checks and teaching text), the instruments on its tray, how its
// pelvis differs from the model's, and how it is scored. Everything else is shared.
const BUILD = 'Build 2.3';
const CASES = SITE ? { tlh: TLH } : { tlh: TLH, rtlh: RTLH, myo: MYO, ect: ECT, cyst: CYS, lsh: LSH, scp: SCP, anat: ANAT }; // the review site carries the hysterectomy alone: the other cases' files are not in its page

// ---------- the positioning guide ----------
// A step that wants the uterus held a particular way (rec) shows the way, until the uterus has once been brought there: a
// transparent uterus at that position, to be matched with the manipulator; a ring on the manipulator's pad, where its
// knob then lies, and a tick on the slider; and, in place of the step's first target, a prompt to do it. Until then the
// scope stays back, on the whole uterus. Matched once, a step does not ask again, since some steps go on to move the
// uterus about. A button turns the guide off (S.posGuide).
const PG = { g: new THREE.Group(), M: new THREE.Matrix4(), A: new THREE.Matrix4(), k: 0, hit: 0, DIST: 15.5,
  mat: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { col: { value: new THREE.Color() }, k: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 col; uniform float k; varying vec3 vN; varying vec3 vV; void main() { float f = 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) ); gl_FragColor = vec4( col, k * ( 0.06 + 0.66 * f * f ) );\n#include <colorspace_fragment>\n}' }) }; // faint over its face, bright round its outline
PG.mesh = new THREE.Mesh(UT.mesh.geometry, PG.mat); PG.mesh.renderOrder = 9; PG.mesh.frustumCulled = false; PG.g.add(PG.mesh); PG.g.matrixAutoUpdate = false; PG.g.visible = false; scene.add(PG.g);
// Are two positions of the uterus the same, near enough? Its fundus within a centimetre and its cervix within 4 mm: near
// enough that whatever a step's checklist asks of the uterus's position is then met.
function poseNear(a, b) {
  poseMat(a, PG.A); _w.set(0, 8.3, 0).applyMatrix4(PG.A); _w2.set(0, 0.5, 0).applyMatrix4(PG.A); poseMat(b, PG.A);
  return _w.distanceTo(_pg.set(0, 8.3, 0).applyMatrix4(PG.A)) < 1 && _w2.distanceTo(_pg.set(0, 0.5, 0).applyMatrix4(PG.A)) < 0.4;
}
const _pg = new V3();
const poseWaits = () => S.posGuide && !S.posOK && S.running && !S.ended && !S.manipOut && S.specimen === 'in' && !CASE.probe && !!STEPS[S.step].rec; // is the guide showing: the uterus has still to be brought to where this step wants it
function poseGuide(dt) { // draw it, and notice when the uterus has arrived
  const st = STEPS[S.step], on = poseWaits();
  if (S.running && !S.posOK && st.rec && poseNear(S.pose, st.rec)) { S.posOK = true; if (on) { PG.hit = 1; sfx.click(); } uiDirty(); }
  if (on) { PG.hit = 0; poseMat(st.rec, PG.M); const b = UT.g.children.find(m => m.isMesh && m.userData.ent === 'uterus' && m.visible); if (b) PG.mesh.geometry = b.geometry; } // the uterus as this case has it
  PG.k = S.running ? damp(PG.k, on ? 1 : 0, on ? 7 : 3.5, dt) : 0; PG.g.visible = PG.k > 0.01; if (!PG.g.visible) return;
  setM(PG.g, PG.M); PG.mat.uniforms.k.value = PG.k; PG.mat.uniforms.col.value.setRGB(lerp(0.3, 0.35, PG.hit), lerp(0.95, 1, PG.hit), lerp(0.9, 0.5, PG.hit)); // teal while it waits, green as it is matched and fades
}
// What the guidance marks next: the uterus to be positioned, then what the other hand is to hold (a step's hold), then the
// step's own next target.
function stepNext() {
  const st = STEPS[S.step];
  if (poseWaits()) return { p: new V3(0, 8.6, 0).applyMatrix4(poseMat(st.rec, PG.A)), act: 'pose', label: 'Position the uterus: match the outline' };
  return (st.hold && holdNext(st.hold)) || (st.next ? st.next() : null);
}

// ---------- step engine (every case) ----------
let stepExpoChecked = false, stepPressed = false;
function enterStep(i) {
  S.step = i; stepExpoChecked = false; stepPressed = false; S.stepAt[i] = S.t; // when each step was begun, for the results
  const st = STEPS[i]; S.posOK = !st.rec || poseNear(S.pose, st.rec);
  if (st.acc != null) st.acc = 0;
  if (st.enter && S.running) st.enter();
  CAM.pan.set(0, 0, 0); CAM.userIns = 0;
  uiDirty(true);
}
function checkExposure() {
  if (stepExpoChecked) return; stepExpoChecked = true;
  const st = STEPS[S.step];
  const held = !st.hold || holdOK(st.hold); // a step's exposure is the uterus's position and whatever its other hand holds
  if ((st.expo && st.expo.some(e => !e.ok())) || !held) { S.stats.expoMiss++; if (S.guided && held) hint('expo', 'Exposure is not set for this step. See the checklist on the right.'); } // what is not held is said where the work is tried (holdMissing)
}
function updateSteps(dt) {
  poseGuide(dt);
  if (!S.running || S.ended) return;
  S.t += dt; if (DEPTH.auto && CTRL.mode === 'mouse') S.stats.autoT += dt;
  S.pressure = damp(S.pressure, S.pressureGoal, 1.2, dt);
  const st = STEPS[S.step];
  if (st.tick) st.tick(dt);
  if (stepPressed && HANDS.some(h => h.firing && h.inst !== 'suction')) checkExposure();
  if (!S.bleeders.length && st.done()) {
    const h = st.hold && st.hold.drop && st.hold.has(); if (h) releaseGrab(h); // a hold that is over with its step
    if (S.step < STEPS.length - 1) { sfx.ok(); toast('Done: ' + st.short, 'ok'); enterStep(S.step + 1); }
  }
  if (poseWaits()) { CAM.goal.set(0, 4.6, 0).applyMatrix4(PG.M).lerp(_w.set(0, 4.6, 0).applyMatrix4(UT.M), 0.5); CAM.insGoal = CAM.goal.distanceTo(CAM.pivot) - Math.max(PG.DIST, st.dist || 12); return; } // back, on the uterus and where it is to go
  const f = st.focus(_w); CAM.goal.copy(f); CAM.goal.y -= 0.2;
  CAM.insGoal = CAM.goal.distanceTo(CAM.pivot) - (st.dist || 12);
}
function endCase() {
  if (S.ended) return;
  S.ended = true; S.running = false; stopSustain();
  showDebrief();
}
