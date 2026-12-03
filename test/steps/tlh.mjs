// The total hysterectomy as it is now done: a side at a time (mesosalpinx, utero-ovarian ligament, the incision carried
// forward to the round ligament, posterior leaf, anterior leaf and its half of the fold, bladder, uterine vessels,
// cardinal ligament), the advanced bipolar for all of it and the hook only for the colpotomy. Each step that wants the
// uterus held a particular way shows it as a transparent uterus to be matched, until it is, and the guide can be turned
// off. The other hand's grasper holds the tube up for the mesosalpinx, which takes four bites from the fimbrial end;
// retracts the cut round ligament while the leaves are opened; and lifts the cut edge of the bladder flap while the
// bladder is swept down from lateral to medial. Peritoneum is sealed and then cut with the blade, bite by bite; the
// utero-ovarian ligament and the uterine vessels take three burns and are cut through the middle one; the ovary lifts
// anteriorly off the sidewall at the ureter survey; the bladder stays one sheet with the leaves beside it; the cuff is
// closed in two layers, the second in single bites through both edges; the needle is held two thirds back from its
// point; at low pressure the right uterine pedicle oozes and the blood collects in the posterior cul-de-sac until it is
// controlled, to be aspirated from there. Real mouse input, auto depth.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  if (await page.isVisible('#caseList .case')) await page.click('#caseList .case:nth-child(1)'); // the review site has the one case and no list
  await page.click('#btnBegin'); await ev(() => { window.__sim.DEPTH.auto = true; });
  const box = await page.locator('#ov').boundingBox();
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const next = () => ev(() => window.__sim.next());
  const to = async n => { await page.mouse.move(box.x + n.x, box.y + n.y, { steps: 3 }); await T(0.9); };
  const waitNext = async () => { let n = await next(), g = 0; while (!n && g++ < 30) { await T(0.1); n = await next(); } return n; }; // a sweep in progress shows no mark
  const atNext = async () => { const n = await waitNext(); await to(n); return n; };
  const quick = async () => { const n = await waitNext(); await page.mouse.move(box.x + n.x, box.y + n.y, { steps: 2 }); await T(0.2); return n; }; // arrive, without dwelling
  const away = async () => { await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.12, { steps: 3 }); await T(0.4); };
  const hold = async s => { await page.mouse.down(); await T(s); await page.mouse.up(); await T(0.3); };
  const inst = async (k, t) => { await ev(([k, t]) => { window.__sim.setActive(k); window.__sim.setInst(k, t); }, [k, t]); await T(1.0); };
  const pose = async () => { await ev(() => { const s = window.__sim, r = s.STEPS[s.S.step].rec; if (r) s.setPoseGoal(r); }); await T(1.6); };
  const restart = async (id, held) => { await away(); await ev(id => { const s = window.__sim; s.startCase(false); let g = 0; while (id && s.STEPS[s.S.step].id !== id && g++ < 30) { s.forceStep(); for (let i = 0; i < 60; i++) s.tick(0.033); } }, id); await pose(); if (held) await take(); }; // held: with what the step's other hand should hold already held
  const seal = async () => { // hold the energy where the prompt says until the prompt changes
    const n = await atNext(); await page.mouse.down(); for (let i = 0; i < 40; i++) { await T(0.1); const m = await next(); if (!m || m.act !== 'seal' || m.label !== n.label) break; } await page.mouse.up(); await T(0.2); return n;
  };
  const blade = async () => { const n = await atNext(); await page.mouse.click(box.x + n.x, box.y + n.y, { button: 'right' }); await T(0.6); return n; }; // fire the blade where the prompt is
  const sealCut = async () => { await seal(); const n = await next(); if (n && n.act === 'cut') await blade(); };
  const click = async () => { const n = await atNext(); await page.mouse.down(); await page.mouse.up(); await T(1.2); return n; };
  // do what the prompt asks of the other hand: take hold with its grasper, carry what is held as far as asked, and go back to the hand that works
  const take = async tool => {
    let n = await next(); if (!n || n.act !== 'grasp') return null; const hand = n.hand;
    await inst(hand, 'grasper'); n = await atNext(); await page.mouse.down(); await page.mouse.up(); await T(0.4);
    for (let g = 0; g < 5; g++) { n = await next(); if (!n || n.act !== 'pull') break; await to(n); }
    await inst(hand === 'L' ? 'R' : 'L', tool || 'bipolar'); return hand;
  };
  const M = () => ev(() => {
    const s = window.__sim, S = s.S, R = S.side.R, L = S.side.L, st = s.STEPS[S.step], V = new s.THREE.Vector3(), W = new s.THREE.Vector3(); s.render();
    const seen = k => { let n = 0; const A = s.URETER[k].arr; for (let z = 10.5, i = 0; z >= -3.5; z -= 0.5) { while (i < A.length - 2 && A[i + 1].z > z) i++; if (s.visibleAt(V.lerpVectors(A[i], A[i + 1], Math.min(1, Math.max(0, (A[i].z - z) / (A[i].z - A[i + 1].z || 1)))), 0.4)) n++; } return n; }; // how much of the ureter's course in the pelvis the scope sees: of 29 places half a centimetre apart, from the brim down to the base of the broad ligament
    const dress = () => { const A = s.AX, P = A.pouchV.geometry.attributes.position; let gape = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) > -0.3) gape = Math.max(gape, Math.abs(P.getZ(i))); // gape: how far the peritoneum on the back of the vagina stands open at the cuff's edge
      return { on: A.on, shown: A.picks.filter(x => x.visible).length, plain: s.URETER.R.tube.on || s.URETER.L.tube.on || s.AN.iliacR.ia.mesh.visible || s.AN.iliacL.iv.mesh.visible, skirt: ['R', 'L'].map(k => A.skirt[k].mesh.visible), deep: ['R', 'L'].flatMap(k => ['duv', 'sva', 'ovl'].map(id => A.c[k][id].t.mesh.visible)).filter(Boolean).length, cervix: s.shown(A.pouch), gape: +gape.toFixed(2) }; };
    const nx = s.next(), lo = s.VUF.lo.pos, join = k => { const a = s.AN.side[k].st.antL.pos, i = k === 'R' ? 36 : 0; return +Math.hypot(a[0] - lo[i], a[1] - lo[i + 1], a[2] - lo[i + 2]).toFixed(3); }; // from the foot of the leaf's cut edge to the corner of the bladder's flap
    const nd = s.HAND.R.sub.needle, grip = nd.needle.getWorldPosition(V).clone(), sw = nd.swage.getWorldPosition(W).clone(), c = S.cuff;
    return { step: st.id, tool: st.tool, ids: s.STEPS.map(x => x.id).join(), lift: [+R.ovLift.toFixed(2), +L.ovLift.toFixed(2)], ov: s.AN.side.R.ovary.position.toArray().map(x => +x.toFixed(2)), seenR: seen('R'), seenL: seen('L'), sig: +s.AX.sigP.toFixed(2), dress: dress(), id: [S.ureterID.R, S.ureterID.L],
      bites: S.mesoBite.R, tube: [20, 32].map(i => V.copy(s.AN.side.R.cur.tubeCur[i]).applyMatrix4(s.UT.Minv).toArray().map(x => +x.toFixed(2))), tubeOn: !R.isth.cut && s.AN.side.R.t.tube.mesh.visible, uo: R.uo.cut,
      roof: [R.roofS, R.roofGoal], roofCut: R.roofCut, round: R.round.cut, post: [R.postS, R.postGoal], ant: [R.antS, R.antGoal], fold: [R.vufGoal, L.vufGoal], foldS: R.vufS, upper: !!R.rel.upper,
      flap: +S.flap.toFixed(2), flapGoal: +S.flapGoal.toFixed(3), cnt: st.cnt, sweep: !!(s.HAND.R.sweep || s.HAND.L.sweep), join: [join('R'), join('L')],
      seals: R.ua.seals.map(z => +z.u.toFixed(3)).sort(), ua: R.ua.cut, uc: +(+R.ua.uc).toFixed(3), card: R.card.cut, colp: S.colp.filter(c => c >= 1).length,
      cuff: { layer: c.layer, done: c.done, pending: !!c.pending, through: c.stitches.filter(b => b.layer === 2).every(b => b.da === b.dp), n: [c.stitches.filter(b => b.layer === 1).length, c.stitches.filter(b => b.layer === 2).length], xs: c.stitches.map(b => +b.x.toFixed(2)), pitch: +s.VG.pose.pitch.toFixed(2) },
      needle: { jaw: nd.jaws[0].rotation.x, point: +grip.distanceTo(s.HAND.R.tip).toFixed(2), swage: +grip.distanceTo(sw).toFixed(2) },
      holds: ['L', 'R'].map(k => (s.HAND[k].grab && s.HAND[k].grab.pull ? s.HAND[k].grab.ent : '')).join(), off: ['L', 'R'].map(k => (s.HAND[k].grab && s.HAND[k].grab.pull ? +s.HAND[k].grab.pull.off.length().toFixed(2) : 0)), meso: +R.meso.p.toFixed(2), mark: nx && nx.p.map(v => +v.toFixed(2)), hand: nx && nx.hand,
      stumps: [-0.1, 0.1].map(d => { const A = s.AN.side.R.cur.round, x = (R.round.uc + d) * (A.length - 1), i = Math.floor(x); return V.lerpVectors(A[i], A[i + 1], x - i).toArray().map(v => +v.toFixed(2)); }), work: st.targets && st.targets()[0] ? s.proj(st.targets()[0].toArray()) : null, // stumps: a place on the round ligament's medial stump and one on its lateral stump; work: where the step's own first target is in the picture
      uoSeals: R.uo.seals.map(z => +z.u.toFixed(3)).sort(), uoAt: +(+R.uo.uc).toFixed(3), tubeGoal: R.tubeGoal, edge: +(s.VUF.q[7].y - s.VUF.q0[7].y).toFixed(2), // edge: how far the bladder flap's cut edge is lifted, a little to the right of the midline
      acts: S.stats.activations, blunt: +S.stats.blunt.toFixed(1), unsealed: S.stats.unsealedCuts, xm: S.stats.expoMiss, inj: Object.keys(S.injuries), bleeders: S.bleeders.length, tech: S.events.filter(e => e.type === 'tech').map(e => e.text),
      toast: document.getElementById('toast').textContent, act: nx && nx.act, label: nx && nx.label, chips: [...document.querySelectorAll('#stepChips .chip')].map(e => e.textContent).join(' | ') };
  });
  // ---- the order ----
  await T(0.3); let m = await M();
  ok('after the survey each side is done in turn, tube first and vessels last, before the other side is started', m.ids === 'survey,mesoR,uoR,roundR,postR,antR,bladR,uaR,cardR,mesoL,uoL,roundL,postL,antL,bladL,uaL,cardL,colp,deliver,cuff,final', m.ids);
  ok('the operation is done in the anatomy case\'s pelvis: its sidewalls, folds, bowel and what lies under the peritoneum are drawn; the plain pelvis\'s ureters and iliac vessels are not; and what lies under the leaves that is the tour\'s to show (the deep uterine vein, the superior vesical artery, the ovarian vessels in their ligament) is not drawn',
    m.dress.on && m.dress.shown > 60 && !m.dress.plain && m.dress.deep === 0 && m.dress.skirt.join() === 'true,true' && m.dress.cervix, m.dress);
  // ---- the positioning guide ----
  const G = () => ev(() => { const s = window.__sim, T3 = s.THREE, n = s.next(), k = document.getElementById('knobTo'), kn = document.getElementById('knob'), far = y => +new T3.Vector3(0, y, 0).applyMatrix4(s.PG.M).distanceTo(new T3.Vector3(0, y, 0).applyMatrix4(s.UT.M)).toFixed(2); s.render();
    return { waits: s.poseWaits(), ok: s.S.posOK, ghost: s.PG.g.visible, k: +s.PG.k.toFixed(2), far: [far(8.3), far(0.5)], want: s.STEPS[s.S.step].rec, pose: [s.S.pose.yaw, s.S.pose.pitch, s.S.pose.push].map(v => +v.toFixed(2)), act: n && n.act, label: n && n.label, ring: k.hidden ? null : [parseFloat(k.style.left), parseFloat(k.style.top)], knob: [parseFloat(kn.style.left), parseFloat(kn.style.top)],
      tick: document.getElementById('pushTo').dataset.at || '', tickX: (() => { const m = document.getElementById('pushTo'), p = document.getElementById('push').getBoundingClientRect(), r = m.getBoundingClientRect(); return m.hidden ? null : +((r.left - p.left - 8) / (p.width - 16)).toFixed(2); })(), dist: +s.CAM.dist.toFixed(1), stepDist: s.STEPS[s.S.step].dist, btn: !document.getElementById('btnExpo').hidden, on: document.getElementById('btnPose').classList.contains('on'), pick: s.PICKS.includes(s.PG.mesh), step: s.STEPS[s.S.step].id, xm: s.S.stats.expoMiss }; });
  await away(); await T(1.5); let g0 = await G();
  ok('the case opens with the uterus where it lies and a transparent uterus where the first step wants it, anteverted and pushed up a little: the prompt is to match it, the step\'s own first target is withheld, and the outline cannot be pointed at or grasped',
    g0.waits && g0.ghost && g0.k > 0.9 && g0.act === 'pose' && /match the outline/.test(g0.label) && g0.far[0] > 2.5 && !g0.pick && g0.step === 'survey', { waits: g0.waits, shown: g0.k, prompt: g0.label, fundusFrom: g0.far[0], wants: g0.want });
  ok('the manipulator\'s pad shows where its knob is to go, and the slider where it is to be set', g0.ring && Math.hypot(g0.ring[0] - g0.knob[0], g0.ring[1] - g0.knob[1]) > 10 && g0.tick === '30' && Math.abs(g0.tickX - 0.3) < 0.03 && g0.on, { ring: g0.ring, knob: g0.knob, tick: g0.tick, along: g0.tickX });
  { const pad = await page.locator('#pad').boundingBox(); await page.mouse.move(pad.x + (pad.width * g0.ring[0]) / 100, pad.y + (pad.height * g0.ring[1]) / 100, { steps: 3 }); await page.mouse.down(); await page.mouse.up(); await T(1.2); }
  let g1 = await G();
  ok('the knob dragged onto the ring anteverts the uterus, but it is not yet pushed up: the outline stays, a little way off', g1.waits && g1.ghost && Math.abs(g1.pose[1] - 0.6) < 0.03 && g1.pose[2] < 0.05 && g1.far[0] < 1 && g1.far[1] > 0.4, { pose: g1.pose, from: g1.far });
  await page.keyboard.down('e'); await T(0.24); await page.keyboard.up('e'); await T(0.5); g1 = await G(); await T(1.5); const g2 = await G();
  ok('pushed up to the tick, the uterus is in the outline: the guide is satisfied, the outline fades, the ring leaves the pad, and the prompt is the step\'s own', g1.ok && !g1.waits && g1.act === 'hover' && g1.k < 0.9 && !g1.ring && g1.tick === '' && !g2.ghost && Math.abs(g1.pose[2] - 0.3) < 0.08, { pose: g1.pose, fading: g1.k, gone: !g2.ghost, prompt: g1.label });
  // ---- the survey: the ovary lifts anteriorly off the sidewall ----
  await away(); await T(1); m = await M(); const rest = m;
  let n = await atNext(); await T(0.3); m = await M();
  ok('an instrument under the right adnexa lifts the right ovary anteriorly, hardly toward the midline, and only that one', /right ureter/.test(n.label) && m.lift[0] > 0.6 && m.lift[1] === 0 && m.ov[1] > rest.ov[1] + 1.4 && Math.abs(m.ov[0] - rest.ov[0]) < 0.4, { lift: m.lift, ovary: [rest.ov, m.ov] });
  ok('with the uterus where the step puts it, anteverted, the right ovary has gone up off the sidewall with it and the right ureter is already seen through the peritoneum along more than half its course; lifting the ovary takes none of that away', rest.seenR >= 15 && m.seenR >= rest.seenR, { before: rest.seenR, lifted: m.seenR, of: 29 });
  await T(1.2); m = await M();
  ok('held there a moment, the ureter is identified without a pinch or a click', m.id[0] && !m.id[1] && m.acts === 0, m.id);
  await away(); await T(1.6); m = await M();
  ok('when the instrument leaves, the ovary settles back on the sidewall', m.lift[0] < 0.05 && Math.abs(m.ov[1] - rest.ov[1]) < 0.1, { lift: m.lift, ovary: m.ov });
  n = await waitNext(); await page.mouse.move(box.x + n.x, box.y + n.y, { steps: 3 }); m = null;
  for (let i = 0; i < 16; i++) { await T(0.1); const x = await M(); if (x.id[1]) break; if (!m || x.seenL >= m.seenL) m = x; } // the most of it that shows while the tip is held there, before it is identified and the step moves on
  ok('on the left the sigmoid colon lies over the pelvic brim, as in the anatomy case, and with the ovary hides most of the ureter; an instrument there lifts the ovary and draws the sigmoid toward the midline, and the ureter shows along the sidewall as it does on the right',
    /left ureter/.test(n.label) && rest.seenL <= 8 && rest.sig < 0.05 && m.lift[1] > 0.6 && m.sig > 0.3 && m.seenL >= rest.seenL + 6 && m.seenL >= 12, { before: rest.seenL, lifted: m.seenL, of: 29, sigmoid: [rest.sig, m.sig], lift: m.lift[1], prompt: n.label });
  await T(1.6); m = await M();
  ok('held there, the left ureter is identified, and the first operative step is the right mesosalpinx, with the bipolar', m.id[1] && m.step === 'mesoR' && m.tool === 'bipolar', { step: m.step, tool: m.tool });
  await T(2.5); g0 = await G();
  ok('the new step wants the uterus deviated to the left, and shows it; while the outline waits the scope stays back on the whole uterus, further off than the step\'s own view, and the exposure can still be set by the button', g0.waits && g0.ghost && g0.act === 'pose' && g0.far[0] > 2.5 && g0.dist > g0.stepDist + 3 && g0.btn && g0.ring[0] < 25, { fundusFrom: g0.far[0], scope: g0.dist, stepView: g0.stepDist, ring: g0.ring });
  await page.click('#btnPose'); await T(1.5); g1 = await G();
  ok('the guide\'s button turns it off: no outline, no ring, the step\'s own prompt and the step\'s own view, though the uterus is not where the step wants it', !g1.on && !g1.waits && !g1.ghost && !g1.ring && !g1.ok && g1.act === 'grasp' && g1.dist < g1.stepDist + 1.5, { on: g1.on, ghost: g1.ghost, prompt: g1.label, scope: g1.dist });
  await ev(() => window.__sim.startCase(false)); await T(0.5); g1 = await G(); await page.keyboard.press('u'); await T(0.5); const g3 = await G();
  ok('off, it stays off when the case is begun again; its key (U) turns it back on', !g1.on && !g1.ghost && g1.act === 'hover' && g3.on && g3.waits && g3.act === 'pose', { restarted: [g1.on, g1.act], key: [g3.on, g3.act] });
  await restart('mesoR'); m = await M();
  // ---- the tube: held up by the other hand, and four bites from the fimbrial end ----
  ok('with the uterus positioned, the mesosalpinx step asks first for the tube to be grasped with the other hand, the left, near its fimbrial end', m.step === 'mesoR' && m.act === 'grasp' && /Grasp the tube/.test(m.label) && m.hand === 'L' && /Tube held up with the grasper/.test(m.chips) && m.holds === ',', { act: m.act, label: m.label, hand: m.hand, chips: m.chips });
  await inst('R', 'bipolar'); n = await ev(() => { const s = window.__sim, V = new s.THREE.Vector3(), G = s.AN.side.R.cur; return s.proj(V.copy(G.tubeAtt[28]).lerp(G.ridge[17], 0.3).toArray()); }); // on the distal mesosalpinx, under the tube
  await page.mouse.move(box.x + n.x, box.y + n.y, { steps: 3 }); await T(0.9); await hold(1.8); m = await M();
  ok('energy on the mesosalpinx with the tube not held seals nothing and says why; it is counted as a step begun without its exposure', m.meso === 0 && m.bites === 0 && /Hold the tube up with the grasper/.test(m.toast) && m.xm === 1 && m.act === 'grasp', { toast: m.toast, missed: m.xm, act: m.act });
  await restart('mesoR'); await inst('L', 'grasper'); await atNext(); await page.mouse.down(); await page.mouse.up(); await T(0.4); m = await M(); const t0 = m.tube;
  ok('the grasper closed on the tube there holds it, and the prompt is to lift it', m.holds === 'tube,' && m.act === 'pull' && /Lift/.test(m.label) && m.off[0] < 0.3, { holds: m.holds, act: m.act, label: m.label });
  await atNext(); m = await M();
  ok('lifted, the tube is held up and its mesosalpinx with it; the hold is kept while the other hand works', m.off[0] > 0.55 && /Tube held up with the grasper/.test(m.chips) && m.act === 'seal', { lifted: m.off[0], act: m.act });
  await inst('R', 'bipolar'); m = await M(); const first = m.mark, fim = await ev(() => { const s = window.__sim, G = s.AN.side.R.cur; return [G.tubeAtt[32], G.ovC, G.tubeAtt[0]].map(v => v.toArray().map(x => +x.toFixed(2))); });
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // the tube as it is held: how far the mark lies from the tube's own middle and from the ovary's, how far the fimbrial end is from the ovary, how far the grasper has carried it and how far it may
  const tubeNow = mark => ev(mark => { const s = window.__sim, G = s.AN.side.R.cur, A = G.tubeCur, V = new s.THREE.Vector3(), P = mark && new s.THREE.Vector3().fromArray(mark), h = s.HANDS.find(x => x.grab && x.grab.ent === 'tube'); let near = 9;
    if (P) for (let i = 0; i < 320; i++) { const x = (i / 319) * (A.length - 1), a = Math.min(A.length - 2, Math.floor(x)); near = Math.min(near, V.lerpVectors(A[a], A[a + 1], x - a).distanceTo(P)); }
    return { toTube: +near.toFixed(2), toOvary: P ? +P.distanceTo(G.ovC).toFixed(2) : 0, fim: +A[A.length - 1].distanceTo(G.ovC).toFixed(2), off: h ? +h.grab.pull.off.length().toFixed(2) : 0, max: h ? +h.grab.pull.max.toFixed(2) : 0, vis: !!(s.next() && s.next().vis) }; }, mark || null);
  const tb0 = await tubeNow(first);
  ok('the first bite asked for is the most distal mesosalpinx, between the fimbriae and the ovary: far from the cornu, within 2 cm of both, and on the web between the two, not on the tube (3 mm or more from the tube\'s middle; in Build 2.0 it was 1.4 mm)', m.holds === 'tube,' && m.act === 'seal' && /first bite, between the fimbriae and the ovary/.test(m.label) && dist(first, fim[0]) < 2 && dist(first, fim[1]) < 2 && dist(first, fim[2]) > 4 && tb0.toTube >= 0.3, { label: m.label, toFimbriae: +dist(first, fim[0]).toFixed(2), toOvary: +dist(first, fim[1]).toFixed(2), toCornu: +dist(first, fim[2]).toFixed(2), toTube: tb0.toTube });
  await sealCut(); await T(1.3); m = await M(); const b1 = m.bites, l1m = m.label, tb1 = await tubeNow(m.mark);
  ok('the first bite frees the fimbrial end: the grasper, which has kept its traction, has carried it further, the fimbriae have come away from the ovary, and the freed length lets the tube be carried further still',
    b1 === 1 && tb1.off > tb0.off + 0.25 && tb1.fim > tb0.fim + 0.6 && tb0.max < 1.65 && tb1.max > tb0.max + 0.3 && tb1.vis, { carried: [tb0.off, tb1.off], fimbriaeFromOvary: [tb0.fim, tb1.fim], mayBeCarried: [tb0.max, tb1.max], nextMarkInView: tb1.vis });
  await sealCut(); await sealCut(); await T(1.3); m = await M(); const b3 = m.bites, hold3 = m.holds, tb3 = await tubeNow(m.mark);
  ok('each bite frees more of it: after three the freed tube has risen with the grasper, well off the ovary, the last bite\'s mark is in view, on the mesosalpinx under the tube, and the tube could be carried over 4.5 cm',
    b3 === 3 && tb3.off > tb1.off + 0.8 && tb3.fim > tb1.fim + 0.8 && tb3.max > 4.5 && tb3.vis && tb3.toTube > 0.25 && tb3.toTube < 0.6, { carried: [tb0.off, tb1.off, tb3.off], fimbriaeFromOvary: [tb0.fim, tb1.fim, tb3.fim], mayBeCarried: tb3.max, markToTube: tb3.toTube });
  ok('each bite is sealed and then cut, and the next is asked for nearer the cornu: after three the tube is still on its last bite of mesosalpinx, still held', b1 === 1 && /second bite/.test(l1m) && b3 === 3 && hold3 === 'tube,' && m.tubeGoal === 0 && /last bite, at the cornu/.test(m.label) && m.step === 'mesoR', { after1: [b1, l1m], after3: [b3, m.label], holds: hold3 });
  await sealCut(); await T(1.8); m = await M();
  ok('four bites free the tube from its mesosalpinx: the grasper lets it go, it stays on the cornu and falls back behind the uterus', m.bites === 4 && m.holds === ',' && m.tubeOn && m.tube[0][2] > 0.9 && m.tube[1][2] > 0.9 && m.tube[1][0] < t0[1][0] - 1.5 && m.tube[1][0] < 2.4 && m.step === 'uoR' && m.unsealed === 0 && m.xm === 0, { bites: m.bites, holds: m.holds, before: t0, after: m.tube, step: m.step });
  // ---- the utero-ovarian ligament: three burns, then forward to the round ligament ----
  await pose(); m = await M();
  ok('the utero-ovarian ligament asks first for a burn toward the uterus, and wants nothing held', m.act === 'seal' && /first burn, toward the uterus/.test(m.label) && !/grasper/.test(m.chips), { label: m.label, chips: m.chips });
  await seal(); m = await M(); const u1 = m.uoSeals, ul1 = m.label;
  await seal(); m = await M(); const u2 = m.uoSeals, ul2 = m.label;
  await seal(); m = await M();
  ok('then for one toward the ovary, then a third between the two: three burns side by side, and only then the prompt to cut, through the middle one', u1.join() === '0.07' && /second burn, toward the ovary/.test(ul1) && u2.join() === '0.07,0.13' && /third burn, between the two/.test(ul2) && m.uoSeals.join() === '0.07,0.1,0.13' && m.act === 'cut' && /middle burn/.test(m.label) && !m.uo, { after1: [u1, ul1], after2: [u2, ul2], after3: [m.uoSeals, m.label] });
  await blade(); await T(0.6); m = await M();
  ok('cut there, the ligament is divided with a seal left on each side: no bleeding, nothing noted; the top of the broad ligament is not yet open', m.uo && m.uoAt === 0.1 && m.bleeders === 0 && m.tech.length === 0 && m.unsealed === 0 && m.step === 'roundR' && m.roof[1] === 0 && !m.roofCut, { uo: m.uo, at: m.uoAt, step: m.step });
  await pose(); m = await M();
  ok('the round ligament step starts by sealing the first bite that carries the incision forward', m.act === 'seal' && /carry the incision forward/.test(m.label), { act: m.act, label: m.label });
  await inst('R', 'hook'); await atNext(); await hold(0.6); m = await M();
  ok('the hook does not do it: this work is the bipolar\'s', m.roof[0] === 0 && m.step === 'roundR' && /Advanced bipolar/.test(m.chips), { roof: m.roof, chips: m.chips });
  await inst('R', 'bipolar'); await atNext(); await hold(1.2); m = await M();
  ok('held on the bite, the bipolar seals it and cuts nothing, however long it is held: the prompt asks for the blade', m.roof[0] === 0.5 && m.roof[1] === 0 && m.act === 'cut' && /Sealed\. Fire the cut blade/.test(m.toast), { sealed: m.roof[0], cut: m.roof[1], act: m.act, toast: m.toast });
  await blade(); m = await M(); const half = m.roof[1];
  await sealCut(); m = await M();
  ok('the blade divides it; a second bite brings the incision to the round ligament, which is then sealed', half === 0.5 && m.roof[1] === 1 && m.act === 'seal' && m.label === 'Seal' && !m.round, { roof: [half, m.roof[1]], act: m.act, label: m.label });
  await sealCut(); await T(0.6); m = await M();
  ok('sealed and cut, the round ligament is divided and the top of the broad ligament is open between the two pedicles', m.round && m.roofCut && m.step === 'postR' && m.tool === 'bipolar' && m.unsealed === 0, { round: m.round, roofCut: m.roofCut, step: m.step });
  // ---- the leaves: the other hand retracts the cut round ligament ----
  await pose(); m = await M(); const st0 = m.stumps;
  ok('with the uterus anteverted, the posterior leaf asks first for the cut end of the round ligament, on the uterus, to be grasped with the other hand', m.step === 'postR' && m.act === 'grasp' && /cut end of the round ligament/.test(m.label) && m.hand === 'L' && /Round ligament retracted with the grasper/.test(m.chips), { act: m.act, label: m.label, hand: m.hand });
  await inst('R', 'bipolar'); await page.mouse.move(box.x + m.work.x, box.y + m.work.y, { steps: 3 }); await T(0.9); await hold(1.2); m = await M();
  ok('energy on the leaf\'s first bite with the ligament not retracted seals nothing and says why', m.post[0] === 0 && /Retract the cut end of the round ligament/.test(m.toast) && m.act === 'grasp', { sealed: m.post[0], toast: m.toast });
  let hand = await take(); m = await M();
  ok('the left grasper takes the stump on the uterus and draws it toward the midline, and holds it there: that stump goes with the jaws, the one on the sidewall stays where it was, and the first bite is asked for',
    hand === 'L' && m.holds === 'round,' && m.off[0] > 0.55 && m.stumps[0][0] < st0[0][0] - 0.4 && dist(m.stumps[1], st0[1]) < 0.05 && m.act === 'seal' && /first bite/.test(m.label), { holds: m.holds, carried: m.off[0], medial: [st0[0], m.stumps[0]], lateral: [st0[1], m.stumps[1]], label: m.label });
  let g = 0; for (; g < 10 && (await M()).step === 'postR'; g++) await sealCut();
  m = await M();
  ok('four bites, each sealed and then cut, open the posterior leaf; the uterus is not yet free, the anterior leaf being whole, and the round ligament is still held', g === 4 && m.post[1] === 1 && m.step === 'antR' && !m.upper && m.ant[1] === 0 && m.holds === 'round,' && m.inj.length === 0 && m.bleeders === 0, { bites: g, post: m.post, step: m.step, upper: m.upper, holds: m.holds });
  await T(0.8); m = await M();
  ok('the peritoneum below the leaf\'s foot, between it and the uterosacral fold, is opened with the leaf: it is gone on the right and whole on the left, and nothing deep to the leaves has come into view that the operation does not itself draw', !m.dress.skirt[0] && m.dress.skirt[1] && m.dress.deep === 0, m.dress);
  await pose(); m = await M();
  ok('the anterior leaf wants the same hold and has it: with the uterus tipped back the first bite is asked for at once', m.step === 'antR' && m.holds === 'round,' && m.off[0] > 0.55 && m.act === 'seal' && /Round ligament retracted with the grasper/.test(m.chips), { holds: m.holds, act: m.act });
  for (let i = 0; i < 3; i++) await sealCut();
  await T(0.5); m = await M();
  ok('three bites open the anterior leaf, the upper uterus comes free on that side, and the grasper lets the round ligament go', m.ant[1] === 1 && m.upper && m.step === 'antR' && m.holds === ',', { ant: m.ant, upper: m.upper, step: m.step, holds: m.holds });
  ok('the step goes on across the vesicouterine fold, with nothing more to hold', m.act === 'seal' && /across the fold/.test(m.label) && m.fold[0] === 0 && !/Round ligament/.test(m.chips), { label: m.label, fold: m.fold, chips: m.chips });
  await seal(); m = await M(); const fs = m.foldS, fc = m.fold[0];
  await blade(); await sealCut(); await T(0.5); m = await M();
  ok('two more bites, sealed and cut, take the right half of the fold to the midline; the left half is left for its own side', fs === 0.5 && fc === 0 && m.fold[0] === 1 && m.fold[1] === 0 && m.step === 'bladR' && !m.inj.includes('bladder') && m.tech.length === 0, { sealedFirst: [fs, fc], fold: m.fold, step: m.step });
  // ---- the bladder, on this side: the other hand lifts the flap's cut edge, and the sweep goes from lateral to medial ----
  await away(); await pose(); m = await M(); const a0 = m.acts;
  ok('the bladder step asks first for the cut edge of the bladder flap to be grasped with the other hand', m.step === 'bladR' && m.act === 'grasp' && /cut edge of the bladder flap/.test(m.label) && m.hand === 'L' && /Bladder flap lifted with the grasper/.test(m.chips) && m.edge === 0, { act: m.act, label: m.label, hand: m.hand });
  await inst('R', 'bipolar'); await page.mouse.move(box.x + m.work.x, box.y + m.work.y, { steps: 2 }); await T(1.8); m = await M();
  ok('the bipolar held at the bladder\'s edge with the flap not lifted does nothing but say so', m.cnt === 0 && m.flapGoal === 0 && /Lift the cut edge of the bladder flap/.test(m.toast), { cnt: m.cnt, toast: m.toast });
  await T(2.5); await page.mouse.down(); await T(0.3); m = await M(); await page.mouse.up(); await T(0.3);
  ok('at the bladder a press of the bipolar gives no energy', m.acts === a0 && /No energy here/.test(m.toast) && m.cnt === 0, { acts: m.acts - a0, toast: m.toast });
  hand = await take(); m = await M(); const w1 = m.mark;
  ok('the left grasper takes the cut edge and lifts it: the flap tents up there, it is held, and the first place to sweep is the most lateral, beside the bladder pillar', hand === 'L' && m.holds === 'vuf,' && m.off[0] > 0.55 && m.edge > 0.4 && m.act === 'hover' && /under the lifted edge/.test(m.label) && w1[0] > 1.8, { holds: m.holds, lifted: m.edge, label: m.label, at: w1 });
  await restart('postR', true); n = await atNext(); await page.mouse.click(box.x + n.x, box.y + n.y, { button: 'right' }); await T(0.6); m = await M();
  ok('the blade on a bite that was not sealed cuts it, and it bleeds: noted as technique, not as an unsealed pedicle', m.post[1] === 0.25 && m.bleeders === 1 && m.tech.length === 1 && /before it was sealed/.test(m.tech[0]) && m.unsealed === 0, { post: m.post, bleeders: m.bleeders, tech: m.tech });
  await restart('bladR', true); await ev(() => window.__sim.setPoseGoal({ push: 0.3 })); await T(1.6); await atNext(); await T(1.4); m = await M();
  ok('with the flap lifted but the cup not pushed up, holding there does nothing but say so, and is not counted against the trainee', m.cnt === 0 && m.flapGoal === 0 && /Set the exposure first/.test(m.toast) && m.xm === 0, { cnt: m.cnt, toast: m.toast, missed: m.xm });
  await restart('bladR', true); await inst('R', 'hook'); n = await atNext(); await T(1.6); m = await M(); await away();
  ok('the hook held at the bladder\'s edge does nothing', m.cnt === 0 && m.flapGoal === 0 && n.act === 'hover', { cnt: m.cnt, act: n.act });
  await inst('R', 'bipolar'); await quick(); await T(0.6); m = await M();
  ok('the bipolar held there starts the instrument sweeping by itself, and the bladder begins to come down', m.cnt === 1 && m.sweep && m.flapGoal > 0.15 && m.flapGoal < 0.18 && m.act === null, { cnt: m.cnt, sweep: m.sweep, flapGoal: m.flapGoal });
  await away(); await T(1.3); m = await M(); const w2 = m.mark;
  ok('the sweep over, the next place along the bladder\'s edge is marked: nearer the midline', !m.sweep && m.cnt === 1 && m.act === 'hover' && m.step === 'bladR' && w2[0] < w1[0] - 0.4, { sweep: m.sweep, cnt: m.cnt, act: m.act, x: [w1[0], w2[0]] });
  await inst('R', 'suction'); await quick(); await T(0.6); m = await M(); await away(); await T(1.3); const w3 = (await M()).mark;
  ok('the suction tip does the same, and the last place is nearer the midline again: the dissection runs from lateral to medial', m.cnt === 2 && m.sweep && m.flapGoal > 0.32 && m.flapGoal < 0.35 && w3[0] < w2[0] - 0.4 && w3[0] > 0, { cnt: m.cnt, sweep: m.sweep, flapGoal: m.flapGoal, x: [w1[0], w2[0], w3[0]] });
  await inst('R', 'bipolar'); await quick(); await T(2.6); m = await M();
  ok('three holds take the bladder half way down, with no energy used, and the uterine vessels on this side are next', m.step === 'uaR' && Math.abs(m.flap - 0.5) < 0.04 && m.acts === 0 && m.blunt >= 3 && m.inj.length === 0, { step: m.step, flap: m.flap, acts: m.acts, blunt: m.blunt });
  ok('the flap has no side edge: the foot of the right leaf\'s cut edge is the corner of the bladder\'s flap, and has come down with it', m.join[0] < 0.05, { gap: m.join[0] });
  // ---- the uterine vessels: three burns, the third between the first two, cut through the middle ----
  await pose(); m = await M();
  ok('the uterine vessels ask first for a burn against the uterus', m.act === 'seal' && /first burn, against the uterus/.test(m.label), { label: m.label });
  await seal(); m = await M(); const s1 = m.seals, l1 = m.label, t1 = m.toast;
  await seal(); m = await M(); const s2 = m.seals, l2 = m.label;
  ok('then for a second beside it, then a third between the two; no prompt to cut until all three are made', s1.length === 1 && /second burn, beside the first/.test(l1) && /Burn 1 of 3/.test(t1) && s2.length === 2 && /third burn, between the two/.test(l2) && m.act === 'seal', { after1: [s1, l1, t1], after2: [s2, l2] });
  await seal(); m = await M();
  ok('three burns side by side, the middle one last, and the prompt is to cut through the middle burn', m.seals.length === 3 && m.seals.join() === '0.075,0.12,0.165' && m.act === 'cut' && /middle burn/.test(m.label), { seals: m.seals, label: m.label });
  await blade(); await T(0.6); m = await M();
  ok('cut there, the vessels are divided with a seal left on each side: no bleeding, nothing noted', m.ua && m.uc === 0.12 && m.bleeders === 0 && m.tech.length === 0 && m.unsealed === 0 && m.step === 'cardR', { cut: m.ua, at: m.uc, bleeders: m.bleeders, step: m.step });
  await pose(); await sealCut(); await T(0.8); m = await M();
  ok('the cardinal ligament divided, the left side begins with its tube', m.card && m.step === 'mesoL' && m.unsealed === 0 && m.bleeders === 0, { card: m.card, step: m.step });
  await restart('uaR'); await inst('R', 'bipolar'); n = await seal(); await page.mouse.move(box.x + n.x, box.y + n.y, { steps: 2 }); await T(0.5); await page.mouse.click(box.x + n.x, box.y + n.y, { button: 'right' }); await T(0.8); m = await M();
  ok('cut through a single burn, the vessels are divided at the edge of the seal: that is noted, and the pedicle oozes', m.ua && m.seals.length === 1 && m.tech.length === 1 && /edge of the seal/.test(m.tech[0]) && m.bleeders === 1 && m.unsealed === 0, { seals: m.seals, tech: m.tech, bleeders: m.bleeders });
  // ---- the left bladder ----
  await restart('bladL'); m = await M();
  ok('by the time the left bladder is reached the whole fold is cut and the bladder is half way down', m.fold[0] === 1 && m.fold[1] === 1 && m.flapGoal === 0.5 && m.step === 'bladL', { fold: m.fold, flapGoal: m.flapGoal });
  hand = await take(); m = await M(); const wl = [m.mark];
  for (let i = 0; i < 3 && (await M()).step === 'bladL'; i++) { await quick(); await T(1.7); const q = await M(); if (q.step === 'bladL' && q.mark) wl.push(q.mark); }
  await T(1.5); m = await M();
  ok('on the left it is the right hand\'s grasper that lifts the flap, and three holds from lateral to medial bring the bladder clear of the cup, still one sheet with the leaf on each side', hand === 'R' && m.step === 'uaL' && m.flap > 0.93 && m.join[0] < 0.05 && m.join[1] < 0.05 && wl.length === 3 && wl[0][0] < wl[1][0] - 0.4 && wl[1][0] < wl[2][0] - 0.4 && wl[2][0] < 0, { hand, step: m.step, flap: m.flap, gaps: m.join, x: wl.map(w => w[0]) });
  // ---- the colpotomy is the hook's ----
  await restart('colp'); m = await M();
  ok('the colpotomy asks for the hook: the one step that does', m.tool === 'hook' && /Monopolar hook/.test(m.chips), { tool: m.tool, chips: m.chips });
  await inst('R', 'bipolar'); await atNext(); await hold(0.7); m = await M(); const bip = m.colp;
  await inst('R', 'hook'); await atNext(); await hold(0.6); m = await M();
  ok('the bipolar does not cut the vagina on the cup; the hook does', bip === 0 && m.colp >= 1, { bipolar: bip, hook: m.colp });
  // ---- the cuff, in two layers ----
  await restart('cuff'); await inst('R', 'needle'); m = await M(); const gape0 = m.dress.gape;
  ok('the needle driver is closed on its needle, which it holds two thirds of the way back from the point: the point is the working tip', m.needle.jaw === 0 && Math.abs(m.needle.point - 1.47) < 0.03 && Math.abs(m.needle.swage - 0.85) < 0.03, m.needle); // chords of 120 and 60 degrees of a needle of radius 0.85 cm
  for (let i = 0; i < 10 && (await M()).cuff.layer === 1; i++) await click();
  await T(2.5); m = await M();
  ok('five stitches right to left, each an anterior bite and then a posterior one, close the cuff; that is the first layer only', m.cuff.n[0] === 5 && m.cuff.n[1] === 0 && m.cuff.layer === 2 && !m.cuff.done && m.step === 'cuff' && /Second layer: one bite through both edges/.test(m.label) && /Run the same suture back/.test(m.toast), { stitches: m.cuff.n, label: m.label, toast: m.toast });
  ok('the closed cuff is presented end-on for the second layer', m.cuff.pitch > 0.3, { pitch: m.cuff.pitch });
  ok('with the uterus out, the peritoneum that lay on the back of the cervix has gone with it, what lies on the back of the vagina has stayed, open at the cuff\'s edge, and it is closed with the cuff', !m.dress.cervix && gape0 > 0.8 && m.dress.gape < 0.15 && m.dress.on && m.dress.skirt.join() === 'false,false' && m.dress.deep === 0, { open: gape0, closed: m.dress.gape });
  const xl = m.cuff.xs[4];
  await click(); m = await M();
  ok('in the second layer one bite is a whole stitch, through both edges: nothing is left waiting for a second bite', m.cuff.n[1] === 1 && !m.cuff.pending && m.cuff.through && /one bite through both edges/.test(m.label), { stitches: m.cuff.n, pending: m.cuff.pending, label: m.label });
  let k2 = 1; for (; k2 < 12 && !(await M()).cuff.done; k2++) await click();
  await T(2.5); m = await M(); const x2 = m.cuff.xs.slice(5), said = await ev(() => window.__sim.S.events.filter(e => e.type === 'info').map(e => e.text).pop());
  ok('four such bites run back left to right, between the stitches of the first layer, finish it', k2 === 4 && m.cuff.done && m.cuff.n[1] === 4 && m.cuff.through && x2[0] > xl && x2[0] < xl + 0.6 && x2.every((x, i) => !i || x > x2[i - 1] + 0.3) && x2[3] > 0.8 && /two layers/.test(said) && m.tech.length === 0 && m.step === 'final', { bites: k2, first: m.cuff.xs.slice(0, 5), second: x2, record: said, step: m.step });
  // ---- low pressure: the right uterine pedicle oozes into the cul-de-sac ----
  const F = () => ev(() => {
    const s = window.__sim, S = s.S, st = s.STEPS[S.step], V = new s.THREE.Vector3(), nx = s.next(); s.render();
    let deep = null; if (s.POOL.visible && s.PF.cols) { const c = s.PF.cols, L = s.POOL.position.y; let d = 0; for (let i = 0; i < c.length; i += 4) if (L - c[i + 2] > d) { d = L - c[i + 2]; deep = [c[i], c[i + 1], +d.toFixed(2)]; } } // where the blood stands deepest: x, z, cm
    return { pool: +S.pool.toFixed(2), shown: s.POOL.visible, deep, bleeders: S.bleeders.map(b => b.label), at: S.bleeders[0] ? s.proj(S.bleeders[0].pt(V).toArray()) : null, ureter: S.bleeders[0] ? +Math.min(...s.URETER.R.arr.map(q => q.distanceTo(S.bleeders[0].pt(V)))).toFixed(2) : null,
      near: S.stats.nearMiss, inj: Object.keys(S.injuries), act: nx && nx.act, label: nx && nx.label, vis: !!(nx && nx.vis), end: !!st.button2.show(),
      short: nx && nx.p ? +Math.min(...['R', 'L'].map(k => { const P = V.fromArray(nx.p), o = s.HAND[k].port, d = P.clone().sub(o), len = d.length(), rc = new s.THREE.Raycaster(o, d.normalize()), h = rc.intersectObjects(s.PICKS, false).filter(x => s.shown(x.object))[0]; return h ? len - h.distance : 0; })).toFixed(2) : null, /* short: how far short of the prompt's place the better-placed port's straight line is stopped */
      mmHg: S.pressureGoal, toast: document.getElementById('toast').textContent, ok: [S.ureterOK.R, S.ureterOK.L] };
  });
  let f = await F();
  ok('before the pressure is lowered the pelvis is dry', f.pool === 0 && !f.shown && f.bleeders.length === 0 && f.act === 'button', { pool: f.pool, act: f.act });
  await ev(() => { const s = window.__sim; s.STEPS[s.S.step].button.fn(); }); await T(2); f = await F(); const p1 = f.pool;
  ok('at 8 mmHg the right uterine pedicle oozes, about 2 cm from the ureter', f.mmHg === 8 && f.bleeders.join() === 'right uterine pedicle' && /right uterine pedicle is oozing/.test(f.toast) && f.ureter > 1.5 && f.ureter < 2.5, { bleeders: f.bleeders, toast: f.toast, ureter: f.ureter });
  ok('and blood collects in the posterior cul-de-sac, behind the cuff and beside the rectum', f.shown && p1 > 1 && p1 < 2.5 && f.deep && f.deep[1] < -3 && f.deep[1] > -7.5 && Math.abs(f.deep[0]) < 3, { mL: p1, deepestAt: f.deep });
  await T(3); f = await F(); const p2 = f.pool;
  ok('it goes on collecting for as long as the pedicle bleeds; the only prompt is at the bleeding point, and the case cannot be ended', p2 > p1 + 1.5 && f.act === 'bleed' && !f.end, { mL: [p1, p2], act: f.act });
  await inst('R', 'bipolar'); await page.mouse.move(box.x + f.at.x, box.y + f.at.y, { steps: 3 }); await T(0.6); await page.mouse.down(); await T(2.2); f = await F(); const p3 = f.pool; await T(1.5); await page.mouse.up(); await T(1.5); f = await F();
  ok('the bipolar held on the pedicle stops it, without a near miss at the ureter even if the press is held on, and the pool stops growing', f.bleeders.length === 0 && f.near === 0 && f.inj.length === 0 && Math.abs(f.pool - p3) < 0.01 && p3 > p2, { mL: [p3, f.pool], near: f.near });
  ok('the blood in the cul-de-sac is then to be aspirated: the case cannot be ended with it there. It lies on the peritoneum beside the uterosacral folds, not under them: the place marked for the suction is in view, and an instrument can be brought to it in a straight line from one port or the other (the folds stand between the ports and much of the cul-de-sac\'s floor)', f.act === 'suction' && /cul-de-sac/.test(f.label) && !f.end && f.shown && f.vis && f.short < 0.8, { act: f.act, label: f.label, end: f.end, inView: f.vis, stoppedShortBy: f.short });
  await inst('R', 'suction'); await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.88, { steps: 3 }); await T(0.6); await hold(1.5); f = await F();
  ok('suction away from the blood takes none of it', Math.abs(f.pool - p3) < 0.01, { mL: f.pool });
  await atNext(); await hold(3); f = await F();
  ok('suction in the cul-de-sac clears it, and the ureters are next', f.pool < 1 && f.act === 'hover' && /right ureter/.test(f.label), { mL: f.pool, label: f.label });
  await atNext(); await T(1.8); await atNext(); await T(1.8); f = await F();
  ok('with both ureters confirmed the case can be ended', f.ok[0] && f.ok[1] && f.end && f.act === 'button', { ureters: f.ok, end: f.end });
  const W = await ev(() => { const s = window.__sim, by = id => s.STEPS.find(x => x.id === id), all = s.STEPS.map(x => x.text.join(' ') + ' ' + x.pearl).join(' '); return { toast: document.getElementById('toast').textContent, deliver: by('deliver').pearl, final: by('final').pearl, text: by('final').text.join(' '), survey: by('survey').text.join(' '), blad: by('bladR').text.join(' '), peristalsis: /peristal/i.test(all) }; });
  ok('a ureter that is seen to move is said to vermiculate, in the survey, at the final check and when it is confirmed; nowhere is it called peristalsis', /vermiculating, not dilated/.test(W.toast) && /Look for vermiculation/.test(W.survey) && /confirm vermiculation/.test(W.text) && !W.peristalsis, { toast: W.toast });
  ok('the specimen\'s pearl recommends contained morcellation if the uterus cannot be removed intact, and does not say that uncontained morcellation never happens', /cannot be removed intact/.test(W.deliver) && /contained morcellation is recommended/.test(W.deliver) && !/never/.test(W.deliver), { pearl: W.deliver });
  ok('the last pearl says that venous bleeding may show itself once the pressure is lowered, without naming a pressure at which it does, and that the decision to perform cystoscopy is individualized, by case and attending surgeon, not by institution', /may show itself once the pressure is lowered/.test(W.final) && !/\d/.test(W.final) && /individualized/.test(W.final) && /attending/.test(W.final) && !/institution/.test(W.final), { pearl: W.final });
  ok('the bladder is taken down from lateral to medial: the step no longer says to work from the midline out to the pillar', /lateral to medial/.test(W.blad) && !/midline out/.test(W.blad), { text: W.blad });
}
