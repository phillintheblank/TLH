// The robot-assisted hysterectomy: its place in the chooser, its instruments (what they are called and what they
// measure), the wrist (the tip stays where the hand puts it, the shaft stays in its port, the joints stay inside
// their range, and the end of the instrument lies as the step in hand wants it to), the scissors (a held click burns
// with the blades open, a right-click closes them and cuts nothing), and the wording of the case. The straight
// instruments of the laparoscopic case are checked to be as they were. Free depth, the tip placed in space.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  // ---- the chooser ----
  await page.click('#caseList .case:nth-child(2)'); await T(0.3);
  let m = await ev(() => { const s = window.__sim; return { id: s.CASE.id, cases: document.querySelectorAll('#caseList .case').length, name: document.getElementById('caseTitle').textContent, steps: s.STEPS.map(x => x.id).join(), tlh: s.CASES.tlh.steps.map(x => x.id).join(), tray: [...document.querySelectorAll('#insts .inst span')].map(e => e.textContent), brief: document.getElementById('caseBrief').textContent, saved: localStorage.getItem('tlh.case.v1') }; });
  ok('the second of eight cases is the robot-assisted total laparoscopic hysterectomy: the hysterectomy\'s own 21 steps', m.cases === 8 && m.id === 'rtlh' && m.name === 'Robot-assisted total laparoscopic hysterectomy' && m.steps === m.tlh && m.steps.split(',').length === 21 && m.saved === 'rtlh', { id: m.id, name: m.name, cases: m.cases });
  ok('its tray: Cadiere forceps, vessel sealer, scissors, the suction and a needle driver', m.tray.join() === 'Cadiere,Vessel sealer,Scissors,Suction,Needle driver', m.tray);
  ok('its brief says that the robot is docked, that the instruments are 8 mm, and that the wrists work by themselves', /robot is docked/.test(m.brief) && /8 mm/.test(m.brief) && /wrist turns the jaws by itself/.test(m.brief), m.brief.slice(-190));
  m = await ev(() => { const html = document.documentElement.outerHTML, bad = html.match(/da\s?vinci|endowrist|intuitive surgical|ligasure|covidien|medtronic|ethicon/i); return bad ? bad[0] : ''; });
  ok('nothing in the page carries a maker\'s or a product line\'s name', m === '', m);
  // ---- the instruments ----
  await page.click('#btnBegin'); await T(0.5);
  m = await ev(() => {
    const s = window.__sim, T3 = s.THREE, o = { own: [], shaft: {}, len: {}, gape: {} };
    const shaftR = sub => { let r = 0; sub.g.traverse(x => { if (x.isMesh && x.geometry.type === 'CylinderGeometry' && x.geometry.parameters.height === 40) r = x.geometry.parameters.radiusTop; }); return r; };
    const jawLen = sub => { const b = new T3.Box3(); sub.jaws[0].children[0].geometry.computeBoundingBox(); b.copy(sub.jaws[0].children[0].geometry.boundingBox); return +(-b.min.z).toFixed(2); };
    for (const k of ['L', 'R']) { const h = s.HAND[k]; o.own.push(h.sub === s.ROB.sub[k] && h.sub !== h.std && h.sub.suction === h.std.suction); }
    const R = s.ROB.sub.R, L = s.HAND.R.std;
    for (const t of ['grasper', 'bipolar', 'hook', 'needle']) { o.shaft[t] = [shaftR(R[t]), shaftR(L[t])]; o.len[t] = R[t].jaws.length ? jawLen(R[t]) : 0; o.gape[t] = R[t].gape.map(g => +(g * 57.2958).toFixed(1)); }
    o.suction = shaftR(R.suction); o.fire = [R.bipolar.fire, R.hook.fire, R.grasper.fire]; o.snip = [!!R.hook.snip, !!R.bipolar.snip, !!L.hook.snip];
    // the forceps' window: a line through the middle of a jaw passes through nothing, one through its rail meets steel
    const jm = R.grasper.jaws[0].children[0]; s.scene.updateMatrixWorld(true); const rc = new T3.Raycaster(), hit = x => { const p = new T3.Vector3(x, 1, -1.1).applyMatrix4(jm.matrixWorld), d = new T3.Vector3(0, -1, 0).transformDirection(jm.matrixWorld); rc.set(p, d); return rc.intersectObject(jm, false).length; };
    o.window = [hit(0), hit(0.13)];
    o.tipX = +R.bipolar.g.position.x.toFixed(2); s.render(); o.hud = [document.getElementById('hudDevL').textContent, document.getElementById('hudDevR').textContent];
    return o;
  });
  ok('with the case in hand each hand has the robot\'s own instruments, 8 mm in the shaft where the straight ones are 5 mm; the suction is the straight one', m.own.every(Boolean) && ['grasper', 'bipolar', 'hook', 'needle'].every(t => m.shaft[t][0] === 0.4 && m.shaft[t][1] === 0.25) && m.suction < 0.3, { shaft: m.shaft, suction: m.suction });
  ok('the Cadiere forceps: 2 cm jaws with a window down them, opening 30 degrees', m.len.grasper === 2 && m.gape.grasper[0] + m.gape.grasper[1] > 29.9 && m.gape.grasper[0] + m.gape.grasper[1] < 30.1 && m.window[0] === 0 && m.window[1] > 0, { len: m.len.grasper, gape: m.gape.grasper, window: m.window });
  ok('the vessel sealer: 2 cm jaws carried 2.6 mm to one side, of which the upper alone opens, 40 degrees; closed on the tissue while it seals', m.len.bipolar === 2 && Math.abs(m.gape.bipolar[0] - 40.1) < 0.2 && m.gape.bipolar[1] === 0 && m.tipX === 0.26 && m.fire[0] === 0.06, { len: m.len.bipolar, gape: m.gape.bipolar, side: m.tipX });
  ok('the scissors: 1.3 cm blades that open 29 degrees, stay open with the energy on, and are the one instrument whose own blades cut', m.len.hook === 1.3 && Math.abs(m.gape.hook[0] + m.gape.hook[1] - 29) < 0.1 && m.fire[1] === 0.7 && m.fire[2] === undefined && m.snip.join() === 'true,false,false', { len: m.len.hook, gape: m.gape.hook, fire: m.fire, snip: m.snip });
  ok('the needle driver: 1 cm jaws, closed on its needle', m.len.needle === 1 && m.gape.needle.join() === '0,0', { len: m.len.needle, gape: m.gape.needle });
  ok('the picture names them', /CADIERE FORCEPS/.test(m.hud[0]) && /VESSEL SEALER/.test(m.hud[1]), m.hud);
  // ---- the wrist ----
  // what the instrument in hand k is doing: its tip, its end and its shaft as they are drawn, and its joints
  const state = k => ev(k => {
    const s = window.__sim, T3 = s.THREE, h = s.HAND[k], sub = h.sub[h.inst], w = sub.w, W = s.RP[k], V = () => new T3.Vector3(); s.scene.updateMatrixWorld(true);
    // the working tip, found on the model itself: how near each jaw, or the needle, comes to where the hand's tip is. The forceps' two
    // jaws stand open to either side of it, each as far from it as the other; the lower jaw of the sealer, the lower blade of the
    // scissors and the needle's point are at it.
    const p = V(), nears = (sub.needle ? [sub.needle] : sub.jaws).map(piv => { let d = 9; piv.traverse(x => { if (!x.isMesh) return; const a = x.geometry.attributes.position; for (let i = 0; i < a.count; i++) d = Math.min(d, p.fromBufferAttribute(a, i).applyMatrix4(x.matrixWorld).distanceTo(h.tip)); }); return d; });
    const near = h.inst === 'grasper' ? Math.abs(nears[0] - nears[1]) + Math.max(0, nears[0] - 2 * Math.sin(h.open * sub.gape[0]) - 0.03) : Math.min(...nears);
    // the shaft: the long cylinder, its axis in the world, and how far that line passes from the port
    let sh = null; sub.g.traverse(x => { if (x.isMesh && x.geometry.type === 'CylinderGeometry' && x.geometry.parameters.height === 40) sh = x; });
    const a = V().setFromMatrixPosition(sh.matrixWorld), ax = V().setFromMatrixColumn(sh.matrixWorld, 1).normalize(), port = V().copy(h.port).sub(a), off = port.addScaledVector(ax, -port.dot(ax)).length();
    const back = V().setFromMatrixColumn(h.grp.matrixWorld, 2).normalize(), hinge = V().setFromMatrixColumn(h.grp.matrixWorld, 0).normalize(), s0 = V().copy(h.tip).sub(h.port).normalize(), c = V().copy(h.tip).sub(s.camera.position).normalize();
    const ang = (w.joints ? [w.ax, w.ay] : [w.yaw, w.pitch]).map(v => v * 57.2958);
    return { inst: h.inst, kind: W.kind, near: +near.toFixed(3), port: +off.toFixed(3), ang: ang.map(v => +v.toFixed(1)), most: Math.max(Math.abs(ang[0]), Math.abs(ang[1])), lim: w.lim * 57.2958, ease: w.ease * 57.2958, bend: +(Math.acos(Math.min(1, -back.dot(s0))) * 57.2958).toFixed(1), d: back.clone().negate().toArray(), hinge: hinge.toArray(), s0: s0.toArray(), on: +(-back.dot(c)).toFixed(3), onStraight: +s0.dot(c).toFixed(3), tip: h.tip.toArray(), open: +h.open.toFixed(2) };
  }, k);
  // put the tip of hand k at p in space, as the mouse would in free depth, and let it settle
  const tipTo = async (k, p, dt) => { await ev(([k, p]) => { const s = window.__sim, h = s.HAND[k]; s.setActive(k); s.poseFromPoint(h, new s.THREE.Vector3().fromArray(p)); }, [k, p]); await T(dt || 1.2); };
  const goStep = async id => { await ev(id => { const s = window.__sim; s.startCase(false); s.S.posGuide = false; let g = 0; while (s.STEPS[s.S.step].id !== id && g++ < 30) { s.forceStep(); for (let i = 0; i < 40; i++) s.tick(0.033); } const r = s.STEPS[s.S.step].rec; if (r) s.setPoseGoal(r); }, id); await T(1.8); };
  const inst = async (k, t) => { await ev(([k, t]) => { window.__sim.setActive(k); window.__sim.setInst(k, t); }, [k, t]); await T(1.0); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  await ev(() => { window.__sim.startCase(false); window.__sim.S.posGuide = false; }); await T(0.6);
  let L = await state('L');
  ok('with nothing asked of it an instrument lies straight on the line from its port: the left hand\'s, which is not driven', L.kind === null && L.bend < 0.5 && L.most < 0.5 && L.port < 0.01, { bend: L.bend, joints: L.ang });
  // every instrument, with its tip carried about the pelvis while a step asks things of it
  const worst = { near: 0, port: 0, over: -99, on: -9, who: {} }, seen = {}; let n = 0;
  for (const [id, tool] of [['uoR', 'bipolar'], ['postR', 'bipolar'], ['mesoL', 'grasper'], ['colp', 'hook'], ['cuff', 'needle']]) {
    await goStep(id);
    for (const k of ['R', 'L']) {
      await inst(k, tool);
      const tg = await ev(() => { const n = window.__sim.next(); return n && n.p; });
      for (const off of [[0, 0, 0], [1.5, 0.5, 1], [-2, 1, 2.5], [0.5, 2.5, 4], [-3, 0.5, 0.5], [3, 1.5, 3], [0, 3, 6]]) {
        await tipTo(k, [tg[0] + off[0], tg[1] + off[1] + 0.3, tg[2] + off[2]], 0.9);
        const q = await state(k); n++; seen[q.kind] = (seen[q.kind] || 0) + 1;
        if (q.port > worst.port) worst.who.port = q.inst; if (q.on - Math.max(0.75, q.onStraight + 0.06) > worst.on) worst.who.on = q.inst + ' ' + q.kind;
        worst.near = Math.max(worst.near, q.near); worst.port = Math.max(worst.port, q.port); worst.over = Math.max(worst.over, q.most - q.ease); worst.on = Math.max(worst.on, q.on - Math.max(0.75, q.onStraight + 0.06));
      }
    }
  }
  ok('wherever the tip is carried, the working tip of the instrument is where the hand\'s tip is (the jaws\' point, the lower blade\'s, the needle\'s)', worst.near < 0.03, { poses: n, worst: +worst.near.toFixed(3) });
  ok('and the shaft comes through its port', worst.port < 0.02, { worst: worst.port, of: worst.who.port });
  ok('the joints stay inside the wrist\'s working range, well short of all it can do', worst.over < 0.6, { over: +worst.over.toFixed(2), asked: seen });
  ok('the end of the instrument is never turned to hide its own tip: no more end-on to the scope than 40 degrees off the line of sight, or than a few degrees more than a straight instrument would be', worst.on < 0.03, { worst: +worst.on.toFixed(3), of: worst.who.on });
  // ---- how it lies at the work ----
  await goStep('uoR'); await inst('R', 'bipolar');
  let g = await ev(() => { const s = window.__sim, st = s.STEPS[s.S.step], V = s.THREE.Vector3, n = s.next(); return { p: n.p, t: st.at(st.uT + 0.03, new V()).sub(st.at(st.uT - 0.03, new V())).normalize().toArray(), act: n.act }; });
  await tipTo('R', [g.p[0] + 2.5, g.p[1] + 2.5, g.p[2] + 0.5], 1.5); let far = await state('R');
  const toward = q => dot(q.d, unit(sub(g.p, q.tip)));
  ok('short of a pedicle the vessel sealer\'s end is turned toward it, more than a straight instrument would point at it', far.kind === 'across' && toward(far) > dot(far.s0, unit(sub(g.p, far.tip))) + 0.03 && far.bend > 5, { toward: +toward(far).toFixed(2), straight: +dot(far.s0, unit(sub(g.p, far.tip))).toFixed(2), bend: far.bend });
  await tipTo('R', g.p, 1.8); let at = await state('R');
  ok('at the pedicle its jaws lie across it, hinge along it', at.kind === 'across' && Math.abs(dot(at.d, g.t)) < 0.35 && Math.abs(dot(at.hinge, g.t)) > 0.85, { along: +dot(at.d, g.t).toFixed(2), hinge: +dot(at.hinge, g.t).toFixed(2), joints: at.ang });
  await goStep('postR'); await inst('L', 'bipolar');
  g = await ev(() => { const s = window.__sim, st = s.STEPS[s.S.step], P = st.path(), n = st.next(); return { p: n.p.toArray(), t: P[1].clone().sub(P[0]).normalize().toArray(), bite: !!n.bite, cam: s.camera.position.toArray() }; });
  await tipTo('L', g.p, 1.8); at = await state('L');
  { // the line and the jaws as the scope sees them: what each has across the picture
    const c = unit(sub(at.tip, g.cam)), pic = v => unit(sub(v, c.map(x => x * dot(v, c)))), tp = pic(g.t), dp = pic(at.d);
    ok('down a line of bites the jaws lie along the line as the scope sees it, to within what the wrist\'s range allows, and stand off the line of sight', g.bite && at.kind === 'along' && Math.abs(dot(tp, dp)) > 0.5 && at.on <= Math.max(0.78, at.onStraight + 0.09) && at.most <= at.ease + 0.6, { inPicture: +dot(tp, dp).toFixed(2), on: at.on, straightOn: at.onStraight, joints: at.ang });
  }
  // holding the tube up
  await goStep('mesoR'); await inst('L', 'grasper');
  g = await ev(() => window.__sim.next());
  await tipTo('L', g.p, 1.2); await ev(() => { const s = window.__sim, h = s.HAND.L; s.freePick(h, 0); s.primaryDown(h); s.primaryUp(h); }); await T(0.3);
  let hold = await ev(() => { const h = window.__sim.HAND.L; return h.grab && h.grab.pull ? { ent: h.grab.ent, nat: h.grab.pull.nat.toArray() } : null; });
  await tipTo('L', [hold.nat[0] - 0.2, hold.nat[1] + 1.5, hold.nat[2] + 0.3], 1.8); at = await state('L');
  ok('holding the tube up, the forceps lie along the pull, jaws toward where the tube lay, with more of the wrist\'s range than other work is given', hold.ent === 'tube' && at.kind === 'pull' && dot(at.d, unit(sub(hold.nat, at.tip))) > 0.75 && at.most <= at.lim + 0.6, { along: +dot(at.d, unit(sub(hold.nat, at.tip))).toFixed(2), joints: at.ang });
  // a hand that is not driven
  await inst('R', 'bipolar'); const kept = await state('L');
  g = await ev(() => window.__sim.next()); await tipTo('R', g.p, 1.5); await tipTo('R', [g.p[0] + 1, g.p[1] + 1, g.p[2] + 2], 1.0);
  let now = await state('L');
  ok('while the other hand works, the hand that holds keeps its wrist where it was', now.kind === 'pull' && Math.abs(now.ang[0] - kept.ang[0]) < 1 && Math.abs(now.ang[1] - kept.ang[1]) < 1, { before: kept.ang, after: now.ang });
  await ev(() => { const s = window.__sim; s.releaseGrab(s.HAND.L); }); await T(1.6); now = await state('L');
  ok('let go while it is not driven, it straightens', now.kind === 'let' && now.most < 2 && now.bend < 2, { joints: now.ang, bend: now.bend });
  await goStep('uoR'); await inst('R', 'bipolar'); g = await ev(() => window.__sim.next()); await tipTo('R', g.p, 1.5); const set = await state('R');
  await ev(() => window.__sim.setActive('L')); await ev(() => { const s = window.__sim; s.forceStep(); }); await T(1.5); now = await state('R');
  ok('a hand whose control is let go keeps its wrist as it is, even when the step moves on', Math.abs(now.ang[0] - set.ang[0]) < 0.5 && Math.abs(now.ang[1] - set.ang[1]) < 0.5 && set.most > 3, { before: set.ang, after: now.ang });
  // changing instruments
  await ev(() => { window.__sim.setActive('R'); window.__sim.setInst('R', 'grasper'); }); await T(0.2); const mid = await state('R'); await T(1.0);
  ok('for a change of instrument the wrist straightens to come out through its port', mid.most < now.most * 0.5 + 1, { before: now.ang, during: mid.ang });
  // ---- the scissors ----
  await goStep('colp'); await inst('R', 'hook');
  m = await ev(() => { const s = window.__sim; s.render(); return { chips: document.getElementById('stepChips').textContent, text: document.getElementById('stepText').textContent, cut: document.getElementById('btnCut').disabled, hud: document.getElementById('hudDevR').textContent }; });
  ok('the colpotomy asks for the monopolar scissors, and says how they are worked', /Monopolar curved scissors in the active hand/.test(m.chips) && /Take the monopolar scissors, which this step alone uses\. Hold to burn, with the blades open/.test(m.text) && /right-click or C closes the blades/.test(m.text) && !/hook/i.test(m.text + m.chips) && /MONOPOLAR SCISSORS/.test(m.hud), { chips: m.chips });
  g = await ev(() => window.__sim.next());
  await tipTo('R', g.p, 1.5);
  const colp = () => ev(() => { const s = window.__sim; return { done: s.S.colp.filter(c => c >= 1).length, sum: +s.S.colp.reduce((a, b) => a + b, 0).toFixed(2), ev: s.S.events.length, inj: Object.keys(s.S.injuries).length, firing: s.HAND.R.firing, act: s.S.stats.activations, toast: document.getElementById('toast').textContent, ebl: +s.S.ebl.toFixed(1) }; });
  const c0 = await colp();
  await ev(() => { const s = window.__sim, h = s.HAND.R; s.freePick(h, 0); s.primaryDown(h); }); await T(0.5);
  const on = await state('R'), c1 = await colp();
  ok('a held click burns with the blades open: both blades stand apart while the vagina is cut on the cup\'s rim, at the point of the lower blade', c1.firing && on.open > 0.6 && c1.sum > c0.sum && on.near < 0.03 && on.kind === 'onto', { open: on.open, cut: [c0.sum, c1.sum], tipToBlade: on.near });
  await ev(() => { const s = window.__sim; s.primaryUp(s.HAND.R); }); await T(0.4);
  const c2 = await colp();
  await page.mouse.move(700, 450); await ev(() => window.__sim.cutAction()); const shut = await state('R'); await T(0.05); const c3 = await colp(); await T(0.8); const open = await state('R'), c4 = await colp();
  ok('a right-click or C closes the blades and they open again: nothing is cut, burned or counted', shut.open === 0 && open.open > 0.6 && c4.sum === c2.sum && c4.ev === c2.ev && c4.inj === 0 && c4.act === c2.act && c4.ebl === c2.ebl && /The blades close: a cold cut/.test(c3.toast) && shut.near < 0.03, { shut: shut.open, after: open.open, toast: c3.toast });
  m = await ev(() => { const s = window.__sim; s.render(); const a = document.getElementById('btnCut').disabled; s.setInst('R', 'grasper'); for (let i = 0; i < 40; i++) s.tick(0.033); s.render(); return [a, document.getElementById('btnCut').disabled]; });
  ok('the Cut button works the scissors as it works the sealer\'s blade, and is off with the forceps in hand', m[0] === false && m[1] === true, m);
  // ---- the wording ----
  const words = id => ev(id => {
    const s = window.__sim; s.setCase(id); s.startCase(false); const out = [];
    for (let i = 0; i < s.STEPS.length; i++) { // each step as it comes up, then on to the next: some take a moment to finish once forced
      for (let j = 0; j < 400 && s.S.step < i; j++) s.tick(0.033);
      s.render(); const n = s.next(); out.push([s.S.step, document.getElementById('stepTitle').textContent, document.getElementById('stepText').textContent, document.getElementById('stepPearl').textContent, document.getElementById('stepChips').textContent, n && n.label].join(' | ')); s.forceStep();
    }
    for (let j = 0; j < 10; j++) s.tick(0.033); out.push(document.getElementById('debrief').hidden ? 'no debrief' : document.getElementById('debrief').textContent); out.push([...document.querySelectorAll('#helpStd [data-say]')].map(e => e.textContent).join(' | '));
    return out.join('\n');
  }, id);
  let w = await words('rtlh');
  ok('every step of the case, its debrief and the help name the robot\'s instruments and none of the straight ones', !/grasper|bipolar|\bhook\b|[{}]/i.test(w) && /Cadiere forceps in your other hand/.test(w) && /With the vessel sealer, divide the mesosalpinx/.test(w) && /Traction with the Cadiere forceps/.test(w) && /cut with the monopolar scissors/.test(w) && /cut blade of the vessel sealer/.test(w), (w.match(/grasper|bipolar|\bhook\b|[{}]/i) || [''])[0]);
  w = await words('tlh');
  ok('the laparoscopic hysterectomy names its own as before, with no mark left unfilled', !/[{}]|Cadiere|vessel sealer|scissors/i.test(w) && /With the grasper in your other hand/.test(w) && /With the advanced bipolar, divide the mesosalpinx/.test(w) && /Take the monopolar hook, which this step alone uses\. Hold to activate and trace the incision\./.test(w) && /Traction with the grasper/.test(w) && /cut blade of the advanced bipolar/.test(w), (w.match(/[{}]|Cadiere|vessel sealer|scissors/i) || [''])[0]);
  // ---- the straight instruments are as they were ----
  m = await ev(() => {
    const s = window.__sim, T3 = s.THREE; s.setCase('tlh'); s.startCase(false); for (let i = 0; i < 20; i++) s.tick(0.033); s.scene.updateMatrixWorld(true);
    const o = { std: [], straight: [], robShown: 0, hud: [document.getElementById('hudDevL').textContent, document.getElementById('hudDevR').textContent], tray: [...document.querySelectorAll('#insts .inst span')].map(e => e.textContent) };
    for (const k of ['L', 'R']) { const h = s.HAND[k]; o.std.push(h.sub === h.std && !h.sub[h.inst].pose); const z = new T3.Vector3().setFromMatrixColumn(h.grp.matrixWorld, 2).normalize(); o.straight.push(+z.dot(new T3.Vector3().copy(h.port).sub(h.tip).normalize()).toFixed(6)); for (const t of ['grasper', 'bipolar', 'hook', 'needle']) if (s.ROB.sub[k][t].g.visible) o.robShown++; }
    return o;
  });
  ok('back in the laparoscopic hysterectomy the instruments are the straight ones, each on the line from its port, and the robot\'s are put away', m.std.every(Boolean) && m.straight.every(v => v > 0.999999) && m.robShown === 0 && /GRASPER/.test(m.hud[0]) && /BIPOLAR/.test(m.hud[1]) && m.tray.join() === 'Grasper,Bipolar,Hook,Suction,Needle driver', m);
}
