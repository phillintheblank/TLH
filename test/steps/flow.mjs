// Drive the whole case through the same "next target" data the guidance overlay draws. QUERY=case=myo plays the
// myomectomy; ect, cyst, lsh and scp the salpingectomy for an ectopic, the ovarian cystectomy, the supracervical
// hysterectomy and the sacrocolpopexy.
// MODE=free: the mouse's free depth, each tip brought to its target in space. MODE=mouse: real mouse events with
// Auto depth on. MODE=hands: scripted hands seen by two simulated cameras (free depth). MODE=handsauto: scripted
// hands seen by one camera (auto depth). Both hand modes go through the whole hand-control pipeline.
// RIG picks the simulated cameras (see handdriver.mjs); NOISE adds tracker jitter.
// The player does what each prompt says: it positions the uterus when the positioning guide asks, takes hold and carries
// with one hand, and works with the other. A prompt to take hold names no hand on the screen. Pointing at the screen
// with Auto depth the player holds with the hand on the other side from the side worked on; in free depth and by hand,
// where an instrument has to get there in a straight line from its port, it holds with whichever hand has the poorer
// line to the work the hold is for, as a person would.
// For looking into a run: FROM and STOP name steps to start at and stop after, SHOTS lists steps to photograph,
// SHOTAT="step:label" photographs the first time that prompt comes up, MISS=1 reports and photographs each time a
// scripted hand comes to rest off its target, EVAL runs a line of script first, VERBOSE prints every move.
// Simulation time is advanced synchronously through the page's tick() so the run does not depend on frame rate.
import fs from 'node:fs';
import { installHandDriver, calibrate } from './handdriver.mjs';
const OUT = new URL('../out/', import.meta.url).pathname;
const STOP = process.env.STOP || '', FROM = process.env.FROM || '', MODE = process.env.MODE || 'mouse';
const SHOTS = (process.env.SHOTS || '').split(',').filter(Boolean);
const VERBOSE = !!process.env.VERBOSE, HANDMODE = MODE === 'hands' || MODE === 'handsauto';
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const log = []; const say = s => { log.push(s); console.log(s); };
  let missN = 0, shotAt = false, D; // driver: T(seconds), moveTo({x,y}), down(), up(), cut(n)
  if (MODE === 'hands' || MODE === 'handsauto') {
    // hands: two cameras, free depth, the tip is brought to each target in space. handsauto: one camera, the hand points at the screen.
    const auto = MODE === 'handsauto';
    await installHandDriver(page, process.env.RIG || (auto ? 'one' : 'two'));
    await ev(() => { window.__simPause = true; window.__sim.HT.sim = true; });
    await page.click('#btnBeginHands');
    const cal = await calibrate(page);
    say('calibrated: ' + JSON.stringify(cal));
    if (process.env.NOISE) await ev(n => { window.__drv.noise = n; }, +process.env.NOISE);
    D = {
      T: dt => ev(n => window.__drv.step(n), Math.max(1, Math.ceil(dt * 30))),
      moveTo: auto
        ? async n => { const k = (n.tryNo || 0) % 5, r = await ev(n => window.__drv.moveTo(window.__sim.active, n.x, n.y), { x: n.x + [0, 6, -6, 0, 0][k], y: n.y + [0, 0, 0, 6, -6][k] }); /* a retry aims a few pixels to one side, as a person would */ if (!r.ok) say('   (pointer did not reach target: ' + JSON.stringify(r) + ')'); await D.T(0.5); }
        : async n => { // use whichever hand has the clear line from its port, with the instrument this step needs; and for a bite on the cuff,
          // which either hand may take, the other hand after five tries with one have come to nothing, as a person would (the left hand, at rest
          // against the vaginal wall at the edge of the picture, could not come off it inside the picture to reach the last stitch at the left angle)
          const r = await ev(([p, tryNo, want, fixed, dip]) => {
            const s = window.__sim, d = window.__drv, T3 = s.THREE, R = new T3.Raycaster(), P = new T3.Vector3().fromArray(p);
            const reach = h => { const v = P.clone().sub(h.port), L = v.length(); R.set(h.port, v.normalize()); const f = R.intersectObjects(s.PICKS, false).filter(x => s.shown(x.object))[0]; return f ? f.distance - L : 9; };
            let h = s.HAND[s.active]; const o = s.HAND[h.key === 'R' ? 'L' : 'R'], dA = reach(h), dO = reach(o);
            if (!fixed && !o.grab && ((dA < -0.65 && dO > dA + 0.3) || (want && want.cuff && tryNo === 5))) { const tool = h.inst; s.setActive(o.key); if (o.inst !== tool) s.setInst(o.key, tool); h = o; d.step(30); }
            if (h.grab && h.grab.pull) { d.park(h.key); const q = d.tipTo(h.key, P, 0.3, false, 260); return { ok: q.ok, carried: true, good: true, hand: h.key, short: +h.tip.distanceTo(P).toFixed(2), clutches: q.clutches }; } // carrying something: take the tip there in space
            if (dip) { d.park(h.key); const q = d.tipTo(h.key, P, 0.35, false, 260), short = h.tip.distanceTo(P); if (short < 1) return { ok: q.ok, dip: true, good: true, hand: h.key, short: +short.toFixed(2) }; } // into a pool: there is nothing to feel for
            const r = d.reach(h.key, p, tryNo, want);
            // A mark on a thin edge with nothing behind it to feel for (the front of the cup rim): the tip slides past it. After three such
            // tries a person brings the tip back to the mark by eye, in space. Before Build 2.1 the tip that slid past was stopped a little
            // way on by the uterosacral fold behind, and the next try began from there.
            if (!r.good && !want && tryNo >= 3 && !h.touch && h.tip.distanceTo(P) > 0.6) { const q = d.tipTo(h.key, P, 0.3, false, 260), short = h.tip.distanceTo(P); return { ok: q.ok, byHand: true, good: short < 0.6, hand: h.key, short: +short.toFixed(2), clutches: q.clutches }; }
            return r;
          }, [n.p, n.tryNo || 0, n.want || null, !!n.hand, n.act === 'suction']);
          if (VERBOSE || !r.ok) say('   reach ' + JSON.stringify(r));
          if (process.env.MISS && !r.good) { say('   miss: ' + JSON.stringify(await ev(() => { const s = window.__sim; return ['L', 'R'].map(k => { const h = s.HAND[k]; return { k, inst: h.inst, tip: h.tip.toArray().map(v => +v.toFixed(2)), ins: +h.ins.toFixed(2), touch: h.touch, ent: h.pick.ent, side: h.pick.side, hit: h.pick.hit, cross: h.cross, lim: h.lim, ahead: +h.ahead.dist.toFixed(2) }; }); })) + ' target ' + JSON.stringify(n.p.map(v => +v.toFixed(2)))); await shot('miss-' + (missN++)); }
          return r.good; // a person looks at where the tip is resting before pinching
        },
      down: () => ev(() => { const d = window.__drv; d.hands[window.__sim.active].ap = 0.14; d.step(3); }),
      up: () => ev(() => { const d = window.__drv; d.hands[window.__sim.active].ap = 0.62; d.step(3); }),
      // a person waits until the jaws sit steady on the sealed zone, and only then pinches: a pinch anywhere else is a burst of energy
      cut: async () => {
        await D.T(0.3);
        const ready = await ev(() => { const s = window.__sim, d = window.__drv, h = s.HAND[s.active]; for (let i = 0, run = 0; i < 45; i++) { run = s.cutReady(h) ? run + 1 : 0; if (run >= 2) return true; d.step(1); } return false; });
        if (ready) { await D.down(); await D.T(0.2); await D.up(); } else if (VERBOSE) say('   (not on the sealed zone: no pinch)');
      }
    };
  } else if (MODE === 'free') {
    // Free depth, driven the way the engine is: swing the better-placed hand at the target, then slide it in
    // (as the wheel does) until it touches tissue or arrives. Real mouse events are covered by free.mjs.
    await page.click('#btnBegin');
    await ev(() => {
      window.__simPause = true; const s = window.__sim, T = s.THREE, R = new T.Raycaster(); s.DEPTH.auto = false; s.INP.noLock = true;
      const reach = (h, P) => { const d = P.clone().sub(h.port), L = d.length(); R.set(h.port, d.normalize()); const f = R.intersectObjects(s.PICKS, false).filter(x => s.shown(x.object))[0]; return f ? f.distance - L : 9; };
      window.__free = {
        go(p, fixed) {
          const P = new T.Vector3().fromArray(p); let h = s.HAND[s.active]; const o = h.key === 'R' ? s.HAND.L : s.HAND.R;
          const dA = reach(h, P), dO = reach(o, P);
          if (h.grab && h.grab.pull) { // carrying something: take the tip there in space
            const a = h.port.clone().addScaledVector(h.dir, h.ins);
            for (let i = 1; i <= 45; i++) { s.poseFromPoint(h, a.clone().lerp(P, i / 45)); s.tick(0.033); }
            for (let i = 0; i < 20; i++) s.tick(0.033);
            return { hand: h.key, carried: true, short: +h.tip.distanceTo(P).toFixed(2) };
          }
          // the other hand, if this one's line from its port is blocked short of the target, or passes it by with nothing there to touch (the thin edge of the cuff, seen from the wrong side) while the other hand's line lands on it
          if (!fixed && !o.grab && ((dA < -0.65 && dO > dA + 0.3) || (dA > 0.6 && Math.abs(dO) < 0.3))) { const tool = h.inst; s.setActive(o.key); if (o.inst !== tool) s.setInst(o.key, tool); h = o; for (let i = 0; i < 45; i++) s.tick(0.033); }
          const d = P.clone().sub(h.port), L = d.length(); h.dir.copy(d.normalize()); h.ins = Math.min(h.ins, L - 1.5);
          for (let i = 0; i < 10; i++) s.tick(0.033);
          let n = 0; while (n++ < 260 && !h.touch && h.ins < L - 0.03) { h.cmd.dz += 0.1; s.tick(0.033); }
          if (h.touch) { h.cmd.dz += 0.15; s.tick(0.033); }
          for (let i = 0; i < 6; i++) s.tick(0.033);
          return { hand: h.key, touch: h.touch, short: +(L - h.ins).toFixed(2), ent: h.pick.ent, press: +h.press.toFixed(2), reach: [+dA.toFixed(1), +dO.toFixed(1)] };
        }
      };
    });
    D = {
      T: dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.max(1, Math.ceil(dt / 0.033))),
      moveTo: async n => { const r = await ev(([p, fixed]) => window.__free.go(p, fixed), [n.p, !!n.hand]); if (VERBOSE) say('   go ' + JSON.stringify(r)); },
      down: () => ev(() => { const s = window.__sim; s.primaryDown(s.HAND[s.active]); }), up: () => ev(() => { const s = window.__sim; s.primaryUp(s.HAND[s.active]); }),
      cut: () => ev(() => window.__sim.cutAction())
    };
  } else {
    await page.click('#btnBegin');
    await ev(() => { window.__simPause = true; window.__sim.DEPTH.auto = true; }); // this driver points at the screen: auto depth
    const box = await page.locator('#ov').boundingBox();
    D = {
      T: dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.max(1, Math.ceil(dt / 0.033))),
      moveTo: async n => { await page.mouse.move(box.x + n.x, box.y + n.y, { steps: 2 }); await D.T(0.9); },
      down: () => page.mouse.down(), up: () => page.mouse.up(),
      cut: async n => { await page.mouse.click(box.x + n.x, box.y + n.y, { button: 'right' }); }
    };
  }
  const T = D.T;
  const next = () => ev(() => window.__sim.next());
  const info = () => ev(() => { const s = window.__sim, st = s.STEPS[s.S.step], h = s.HAND[s.active], P = h.pick; return { i: s.S.step, id: st.id, tool: st.tool, rec: st.rec, ended: s.S.ended, t: s.S.t, ebl: s.S.ebl, nb: s.S.bleeders.length, inj: Object.keys(s.S.injuries).join(','), nev: s.S.events.length, xm: s.S.stats.expoMiss, pick: { ent: P.ent, side: P.side, u: +P.u.toFixed(3), v: +P.v.toFixed(3) }, near: h.near, inst: h.inst, on: h.ptr.on, holds: ['L', 'R'].filter(k => s.HAND[k].grab && s.HAND[k].grab.pull).join(''), prog: st.progress ? st.progress() : '' }; });
  const setPose = async p => { await ev(p => window.__sim.setPoseGoal(p), p); await T(1.4); };
  const setHand = async k => { if ((await ev(() => window.__sim.active)) === k) return; await ev(k => window.__sim.setActive(k), k); await T(0.3); };
  const holder = sug => ev(sug => { // which hand takes a hold: the suggested one, unless it alone has the clear line to the work
    const s = window.__sim, T3 = s.THREE, st = s.STEPS[s.S.step], w = st.next && st.next(), oth = sug === 'R' ? 'L' : 'R'; if (!w || !w.p || s.DEPTH.auto) return sug;
    const R = new T3.Raycaster(), reach = k => { const port = s.HAND[k].port, d = w.p.clone().sub(port), L = d.length(); R.set(port, d.normalize()); const f = R.intersectObjects(s.PICKS, false).filter(x => s.shown(x.object))[0]; return f ? f.distance - L : 9; };
    const hold = reach(sug), work = reach(oth); return work < -0.65 && hold > work + 0.3 ? oth : sug; }, sug);
  const freeHand = async () => { const k = await ev(() => { const s = window.__sim, h = s.HAND[s.active]; return h.grab && h.grab.pull ? (h.key === 'R' ? 'L' : 'R') : null; }); if (k) await setHand(k); }; // never change the instrument in a hand that is holding
  const setInst = async t => { const cur = await ev(() => window.__sim.HAND[window.__sim.active].inst); if (cur === t) return; await ev(t => window.__sim.setInst(window.__sim.active, t), t); await T(0.9); };
  const shot = async name => { await T(1.5); await ev(() => window.__sim.render()); await page.waitForTimeout(300); await page.screenshot({ path: OUT + name + '.png' }); };
  if (FROM) { await ev(id => { const s = window.__sim; let g = 0; while (s.STEPS[s.S.step].id !== id && g++ < 40) { s.forceStep(); for (let i = 0; i < 90; i++) s.tick(0.033); } }, FROM); say('skipped to ' + FROM); }
  if (process.env.EVAL) await ev(src => { (0, eval)(src); }, process.env.EVAL); // set something up first, e.g. EVAL="__sim.S.pool=20"
  const colpPoses = [{ yaw: 0, pitch: -0.1, push: 1 }, { yaw: 0, pitch: 0.95, push: 1 }, { yaw: -0.5, pitch: 0.2, push: 1 }, { yaw: 0.5, pitch: 0.2, push: 1 }, { yaw: -0.45, pitch: 0.95, push: 1 }, { yaw: 0.45, pitch: 0.95, push: 1 }];
  let lastStep = -1, stuck = 0, colpI = 0, guard = 0, lastInj = '', lastEv = 0, prevId = '', xm = 0, bleedNb = -1, bleedTries = 0;
  while (guard++ < 1200) {
    const I = await info();
    if (I.inj !== lastInj) { say('  !! injury during ' + I.id + ': ' + I.inj + ' pick=' + JSON.stringify(I.pick)); lastInj = I.inj; }
    if (I.nev !== lastEv) { const evs = await ev(n => window.__sim.S.events.slice(n).map(e => e.type + ': ' + e.text), lastEv); for (const e of evs) say('  event [' + I.id + '] ' + e); lastEv = I.nev; }
    if (I.xm !== xm) { say('  expoMiss -> ' + I.xm + ' during ' + I.id); xm = I.xm; }
    if (I.ended) { say('ENDED t=' + I.t.toFixed(1) + ' ebl=' + I.ebl.toFixed(0)); break; }
    if (I.i !== lastStep) {
      if (lastStep >= 0) { say('done ' + prevId + ' at t=' + I.t.toFixed(1)); if (SHOTS.includes(prevId)) await shot('f-' + prevId); if (STOP === prevId) break; }
      lastStep = I.i; prevId = I.id; stuck = 0;
      if (I.rec) await setPose(I.rec);
      if (HANDMODE) await ev(() => { const s = window.__sim, d = window.__drv; for (const k of ['L', 'R']) if (!s.HAND[k].grab && d.hands[k].ap < 0.3) d.hands[k].ap = 0.62; d.step(3); }); // a hand left pinched on something that has since gone
      await freeHand();
      if (I.tool !== 'any') await setInst(I.tool);
      await T(0.8);
      if (SHOTS.includes('pre-' + I.id)) await shot('pre-' + I.id);
      continue;
    }
    const n = await next();
    if (!n) { await T(0.3); if (++stuck > 30) { say('STUCK (no next) at ' + I.id + ' ' + JSON.stringify(I)); break; } continue; }
    if (process.env.SHOTAT && !shotAt && (I.id + ':' + n.label).startsWith(process.env.SHOTAT)) { shotAt = true; await shot('at'); } // SHOTAT="meso:Seal: bite toward": a picture the first time that prompt comes up
    if (n.act === 'bleed') {
      if (I.nb === bleedNb) { if (++bleedTries > 8) { say('NO PROGRESS at ' + I.id + ': the bleeding point was not controlled, pick=' + JSON.stringify(I.pick)); await shot('stuck-' + I.id); break; } } else { bleedNb = I.nb; bleedTries = 0; }
      await freeHand(); await setInst('bipolar'); n.tryNo = stuck; if ((await D.moveTo(n)) === false) { if (++stuck > 8) { say('NO PROGRESS at ' + I.id + ': the tip never came to rest on the bleeder'); break; } continue; } stuck = 0; await D.down(); await T(1.7); await D.up(); if (I.tool !== 'any') await setInst(I.tool); continue;
    }
    if (n.act === 'pose') { await setPose(I.rec); if (++stuck > 6) { say('STUCK (the uterus was not brought to the outline) at ' + I.id); break; } continue; } // the positioning guide: bring the uterus to where the step wants it
    if (n.act === 'button') { await ev(() => window.__sim.render()); const b2 = await page.locator('#stepBtn2').isVisible(); await page.click(b2 ? '#stepBtn2' : '#stepBtn1'); await T(0.6); continue; }
    if ((I.id === 'colp' || I.id === 'amp') && (n.hidden || !n.vis)) { await setPose(colpPoses[colpI++ % colpPoses.length]); if (colpI > 40) { say('STUCK colp ' + I.prog); break; } continue; }
    // by hand a bite goes wherever on the edge is in line and in view, not only on the marker
    if (!n.vis && n.act !== 'suction' && !(n.act === 'bite' && MODE === 'hands')) { if (++stuck > 4) { say('TARGET HIDDEN at ' + I.id + ' act=' + n.act + ' label=' + n.label); await shot('hidden-' + I.id); break; } }
    if (process.env.PROBE && n.p) { // can each port reach this target in a straight line?
      const r = await ev(p => { const s = window.__sim, T = s.THREE, R = new T.Raycaster(), o = {}; for (const k of ['L', 'R']) { const port = s.HAND[k].port, d = new T.Vector3().fromArray(p).sub(port), L = d.length(); d.normalize(); R.set(port, d); const f = R.intersectObjects(s.PICKS, false).filter(h => s.shown(h.object))[0]; o[k] = f ? (f.distance - L).toFixed(1) + ' ' + f.object.userData.ent + (f.object.userData.side || '') : 'free'; } return o; }, n.p);
      say('   reach ' + I.id + ' ' + n.act + ': L[' + r.L + '] R[' + r.R + ']');
    }
    const before = JSON.stringify([I.prog, n.act, n.label]);
    if (n.act === 'grasp' && n.keep && n.hand) n.hand = await holder(n.hand);
    if (n.hand) await setHand(n.hand); else await freeHand();
    if (n.act === 'suction') await setInst('suction'); else if (n.tool) await setInst(n.tool); else if (I.tool !== 'any') await setInst(I.tool);
    n.tryNo = stuck;
    if ((await D.moveTo(n)) === false && n.want && !n.want.cuff) { if (++stuck > 8) { say('NO PROGRESS at ' + I.id + ' act=' + n.act + ' label=' + n.label + ': the tip never came to rest on the target'); await shot('stuck-' + I.id); break; } continue; }
    if (VERBOSE) { const J = await info(); say('   ' + I.id + ' ' + n.act + ' "' + n.label + '" pick=' + JSON.stringify(J.pick) + ' near=' + J.near + ' on=' + J.on + (J.holds ? ' holding=' + J.holds : '')); }
    if (n.act === 'hover') await T(1.3); // hold near: no press
    else if (n.act === 'pull') await T(0.6); // carry what is held: no press
    else if (n.act === 'grasp' && n.keep && HANDMODE) { await D.down(); await T(0.5); if (!(await info()).holds) { await D.up(); await T(0.3); } } // by hand the grasper holds only while pinched: stay pinched, unless the jaws closed on nothing
    else if (n.act === 'click' && HANDMODE && n.hand && I.holds.includes(n.hand)) { await D.up(); await T(0.8); } // by hand, letting go is relaxing the pinch and keeping it relaxed
    else if (n.act === 'click' || n.act === 'bite' || n.act === 'grasp' || n.act === 'place') { await D.down(); await T(0.1); await D.up(); await T(n.act === 'bite' ? 1.2 : 0.3); }
    else if (n.act === 'cut') { await D.cut(n); await T(0.5); }
    else if (n.act === 'seal' || n.act === 'inject') { await D.down(); for (let k = 0; k < 40; k++) { await T(0.2); const m = await next(); if (!m || m.act !== n.act || m.label !== n.label) break; } await D.up(); await T(0.2); }
    else if (n.act === 'trace' || n.act === 'push') { await D.down(); await T(n.act === 'push' ? 0.75 : 0.25); await D.up(); await T(0.15); }
    else if (n.act === 'suction') { await D.down(); await T(2.5); await D.up(); }
    if (VERBOSE && n.act === 'trace' && n.p) say('      after: ' + JSON.stringify(await ev(p => { const s = window.__sim, v = new s.THREE.Vector3().fromArray(p); return { d: ['L', 'R'].map(k => +s.HAND[k].tip.distanceTo(v).toFixed(2)), touch: ['L', 'R'].map(k => !!s.HAND[k].touch), active: s.active, acts: s.S.stats.activations, colp: s.S.colp ? s.S.colp.map(c => c >= 1 ? 1 : c > 0 ? '.' : 0).join('') : '' }; }, n.p)));
    const J = await info(), m = await next();
    const after = JSON.stringify([J.prog, m && m.act, m && m.label]);
    // By hand a tip brought to a spot by eye can slide past it several times running before it lands: at the front of
    // the cup rim it took six tries on Build 1.2's page and, with the picture now still, sometimes seven.
    if (J.i === I.i && after === before) { if (++stuck > (HANDMODE ? 9 : 5)) { say('NO PROGRESS at ' + I.id + ' act=' + n.act + ' label=' + n.label + ' pick=' + JSON.stringify(J.pick) + ' near=' + J.near + ' on=' + J.on + ' inst=' + J.inst + ' prog=' + J.prog); await shot('stuck-' + I.id); break; } } else stuck = 0;
  }
  const fin = await ev(() => { const s = window.__sim.S; return { step: s.step, ended: s.ended, t: +s.t.toFixed(1), ebl: +s.ebl.toFixed(1), injuries: Object.keys(s.injuries), stats: s.stats, stitches: s.cuff.stitches.length, bites: s.cuff.stitches.map(b => [b.x, b.da, b.dp].map(v => +v.toFixed(2)).join('/')), score: window.__sim.CASE.score(), lsh: s.lsh && !s.scp && { off: s.lsh.off, canal: s.lsh.canal, specimen: s.specimen }, scp: s.scp && { fix: s.scp.fix.map(f => f.leaf + f.i).join(), sac: s.scp.sac.map(b => [b.x, b.z].map(v => +v.toFixed(2)).join('/')), tension: s.scp.tension && +s.scp.tension.toFixed(2), per: s.scp.per, msv: s.scp.msv }, cyst: s.cyst && { rupt: s.cyst.rupt, burn: +s.cyst.burn.toFixed(1), n: s.cyst.n, out: s.cyst.out, spill: s.cyst.spill }, ect: s.ect && { tear: s.ect.tear, dropped: s.ect.dropped, tCtrl: s.ect.tCtrl && +s.ect.tCtrl.toFixed(1), pool: +s.pool.toFixed(1), stump: +s.side.R.isth.uc.toFixed(3), clots: s.ect.clots }, myo: s.myo && { fib: s.myo.fib, cavity: s.myo.cavity, coag: +s.myo.coag.toFixed(1), untold: s.myo.untold, dropped: s.myo.dropped, deep: s.myo.deep.st.map(b => [b.x, b.a, b.b].map(v => +v.toFixed(2)).join('/')), sero: s.myo.sero.st.map(b => [b.x, b.a, b.b].map(v => +v.toFixed(2)).join('/')) } }; });
  say(JSON.stringify(fin));
  fs.writeFileSync(OUT + 'flow-' + MODE + '.log', log.join('\n'));
  await ev(() => window.__sim.render());
  await page.waitForTimeout(300);
}
