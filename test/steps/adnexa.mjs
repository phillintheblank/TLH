// The leaves of the broad ligament and the end of the tube, as a surgeon corrected them after Build 1.6.
// The leaves carry a net of fine vessels. A leaf stretched by a uterus held to the other side is a flat sheet that runs
// straight to the wall, with no shoulder on the way and no free edge; left slack it lies on the sidewall as it did.
// The tube is stiff as far as its ampulla and limp beyond: its end lies on the ovary wherever the uterus is held, and
// on the ovary's cyst where it has one; it trails what carries it and settles; an instrument lifts it, and let go it
// falls back.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  await ev(() => { window.__simPause = true; });
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  await ev(() => {
    const s = window.__sim, T3 = s.THREE, V = () => new T3.Vector3(), OV = [1.3, 0.85, 0.7], q = new T3.Quaternion(), p = V(), a = V(), b = V();
    window.__ad = {
      G: k => s.AN.side[k].cur,
      // how far a place stands off an ovary's own surface, along the line from the ovary's centre (negative: inside it)
      off(k, v) { const G = this.G(k); q.copy(G.ovQ).invert(); p.copy(v).sub(G.ovC).applyQuaternion(q); const r = Math.hypot(p.x / OV[0], p.y / OV[1], p.z / OV[2]); return ((r - 1) * p.length()) / r; },
      tube(k) { const A = this.G(k).tubeCur; return { tip: +this.off(k, A[32]).toFixed(3), least: +Math.min(...A.slice(17).map(v => this.off(k, v))).toFixed(3) }; },
      // the tube as a stiff tube would be carried: the curve through its four control points
      stiff(k) { const c = this.G(k).c, C = [c.cT, c.t1, c.t2, c.fim], out = []; for (let i = 0; i < 33; i++) { const t = (i / 32) * 3, j = Math.min(Math.floor(t), 2), f = t - j, f2 = f * f, f3 = f2 * f, p0 = C[Math.max(j - 1, 0)], p1 = C[j], p2 = C[j + 1], p3 = C[Math.min(j + 2, 3)], o = V();
        for (const e of ['x', 'y', 'z']) o[e] = 0.5 * (2 * p1[e] + (-p0[e] + p2[e]) * f + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * f2 + (-p0[e] + 3 * p1[e] - 3 * p2[e] + p3[e]) * f3); out.push(o); } return out; },
      // the sharpest turn between one stretch of the limp end and the next (degrees), and its shortest stretch
      bends(k) { const A = this.G(k).tubeCur; let turn = 0, short = 9; for (let i = 17; i < 32; i++) { a.subVectors(A[i], A[i - 1]); b.subVectors(A[i + 1], A[i]); turn = Math.max(turn, (a.angleTo(b) * 180) / Math.PI); short = Math.min(short, b.length()); } return { turn: Math.round(turn), short: +short.toFixed(3) }; },
      // how far a place stands in from the anatomy case's pelvic wall (negative: under it)
      wall(v, sg) { const F = s.axPt([s.wallTh(v, sg), v.z, 0], sg, V()); return Math.hypot(F.x, F.y + 1.3) - Math.hypot(v.x, v.y + 1.3); },
      // the lateral roof of a broad ligament against the flat sheet between its two ligaments (the round ligament in front, the ovary's ridge and the
      // infundibulopelvic behind): how far any of it lies off that sheet or off the sheet's own lines carried on past its end (off), how far it is
      // carried on (on), where its lateral end is against the wall (edge), and where its lateral quarter is, midway between the ligaments (onWall)
      roof(k) { const sd = s.AN.side[k], st = sd.st.roofL, ns = st.ns, nt = st.nt, sg = sd.s, G = sd.cur, uR = s.S.side[k].round.uc, uU = s.S.side[k].uo.uc, out = { off: 0, on: 0, edge: [9, -9], onWall: [9, -9] };
        const samp = (A, u, o) => { const f = Math.min(Math.max(u, 0), 1) * (A.length - 1), i = Math.min(A.length - 2, Math.floor(f)); return o.lerpVectors(A[i], A[i + 1], f - i); };
        const flat = (u, v, o) => { samp(G.round, u, o).lerp(samp(G.ridge, u, V()), v); o.y -= 0.3 * Math.sin(Math.PI * v); return o; }, P = (i, j) => V().fromArray(st.pos, (j * ns + i) * 3);
        for (let j = 1; j < nt - 1; j++) { const v = j / (nt - 1), u0 = uR + (uU - uR) * v, dir = flat(1, v, V()).sub(flat(0.75, v, V())).normalize();
          for (let i = 0; i < ns; i++) { const d = P(i, j).sub(flat(u0 + (1 - u0) * (i / (ns - 1)), v, V())), along = d.dot(dir); out.on = Math.max(out.on, along); out.off = Math.max(out.off, d.addScaledVector(dir, -along).length()); }
          const e = this.wall(P(ns - 1, j), sg); out.edge[0] = Math.min(out.edge[0], e); out.edge[1] = Math.max(out.edge[1], e);
          if (j >= 3 && j <= 5) for (let i = ns - 3; i < ns; i++) { const w = this.wall(P(i, j), sg); out.onWall[0] = Math.min(out.onWall[0], w); out.onWall[1] = Math.max(out.onWall[1], w); } }
        for (const key of ['off', 'on']) out[key] = +out[key].toFixed(2); out.edge = out.edge.map(x => +x.toFixed(2)); out.onWall = out.onWall.map(x => +x.toFixed(2)); return out; },
      pose(p) { s.setPoseGoal(Object.assign({ yaw: 0, pitch: 0.17, push: 0 }, p)); for (let i = 0; i < 150; i++) s.tick(0.033); },
    };
  });

  // ---- the anatomy case ----
  await ev(() => { const s = window.__sim; s.setCase('anat'); s.AX.mode = 'tour'; s.AX.set = 'all'; s.AX.tourSide = 'R'; s.AX.path.length = 0; s.setCase('anat'); });
  await page.click('#btnBegin'); await page.mouse.move(5, 5); await T(1);

  // the vessels on the leaves: what the strips carry, and what that does to the picture
  const ves = await ev(() => {
    const s = window.__sim, leaves = ['antM', 'antL', 'roofM', 'roofL', 'postM', 'postL'], out = { carry: [], meso: [] }, strips = [];
    for (const k of ['R', 'L']) { for (const n of leaves) { const st = s.AN.side[k].st[n], v = st.geo.attributes.ves; strips.push(st); if (!v || Math.min(...v.array) !== Math.max(...v.array) || !(v.array[0] > 0.3 && v.array[0] < 0.9) || st.mesh.material !== s.MAT.leaf) out.carry.push(k + n); }
      for (const n of ['mesoM', 'mesoL']) if (s.AN.side[k].st[n].geo.attributes.ves) out.meso.push(k + n); }
    out.amount = strips[0].geo.attributes.ves ? strips[0].geo.attributes.ves.array[0] : 0;
    s.axGo(s.STEPS.findIndex(x => x.id === 'antleaf')); for (let t = 0; t < 120; t++) s.tick(0.033);
    const cv = s.renderer.domElement, shot = () => { s.render(0.5); const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, t.width, t.height).data; };
    const withV = shot(), kept = strips.map(st => st.geo.attributes.ves && Float32Array.from(st.geo.attributes.ves.array));
    strips.forEach(st => { const v = st.geo.attributes.ves; if (v) { v.array.fill(0); v.needsUpdate = true; } }); const without = shot();
    strips.forEach((st, i) => { const v = st.geo.attributes.ves; if (v) { v.array.set(kept[i]); v.needsUpdate = true; } }); s.render(0.5);
    let changed = 0, darker = 0, dg = 0; for (let i = 0; i < withV.length; i += 4) { const d = Math.max(Math.abs(withV[i] - without[i]), Math.abs(withV[i + 1] - without[i + 1]), Math.abs(withV[i + 2] - without[i + 2])); if (d > 10) { changed++; dg += withV[i + 1] - without[i + 1]; if (withV[i + 1] < without[i + 1]) darker++; } }
    out.px = cv.width * cv.height; out.changed = changed; out.share = +(changed / out.px * 100).toFixed(2); out.darker = changed ? +(darker / changed).toFixed(2) : 0; out.green = changed ? +(dg / changed).toFixed(1) : 0; return out;
  });
  ok('the anterior and posterior leaves and the roof of each broad ligament, twelve strips, carry the finer vessel net, all at one strength; the mesosalpinx, which has its own vessels, does not',
    !ves.carry.length && !ves.meso.length && Math.abs(ves.amount - 0.6) < 1e-6, { without: ves.carry, meso: ves.meso, strength: +ves.amount.toFixed(2) });
  ok('and it is drawn: at the anterior leaf\'s stop, taking the net off the leaves changes more than 0.3% of the picture, and nearly everywhere it was, the leaf was redder and darker with it',
    ves.share > 0.3 && ves.darker > 0.9 && ves.green < -8, { pixels: ves.px, changed: ves.changed, percent: ves.share, darker: ves.darker, green: ves.green });

  // the stretched leaf
  const leaf = await ev(() => { const s = window.__sim, A = window.__ad, out = {}; s.axGo(s.STEPS.findIndex(x => x.id === 'fundus')); for (let t = 0; t < 60; t++) s.tick(0.033);
    A.pose({ yaw: 0.62 }); out.right = { L: A.roof('L'), R: A.roof('R') }; A.pose({ yaw: -0.62 }); out.left = { L: A.roof('L'), R: A.roof('R') }; A.pose({ yaw: 0 }); out.mid = { L: A.roof('L'), R: A.roof('R') };
    A.pose({ yaw: 0.62, pitch: 1, push: 1 }); out.ante = A.roof('L'); A.pose({ yaw: -0.62, pitch: -0.28, push: 1 }); out.retro = A.roof('R'); A.pose({}); return out; });
  const taut = [leaf.right.L, leaf.left.R, leaf.ante, leaf.retro];
  ok('with the uterus held fully to one side, the far broad ligament\'s roof just stretches: it is the flat sheet between the round ligament and the infundibulopelvic, carried on in its own lines past the sheet\'s end, and no point of it lies more than half a millimetre off that (it was drawn down onto the wall over its lateral half, up to 2.8 cm off the sheet, which made the dome), in the plain position and with the uterus anteverted or retroverted and pushed up as well',
    taut.every(r => r.off < 0.05 && r.on > 0.5), taut.map(r => ({ off: r.off, on: r.on })));
  ok('and it has no free edge: carried on by no more than 6 cm, its lateral end meets the wall along its whole length, a millimetre under the surface',
    taut.every(r => r.edge[0] > -0.16 && r.edge[1] < -0.04 && r.on < 6.1), taut.map(r => [r.edge, r.on]));
  const slack = [leaf.mid.L, leaf.mid.R, leaf.right.R, leaf.left.L];
  ok('left slack, with the uterus in the middle or held to its own side, the lateral part of the roof is drawn down off that sheet (by 2 cm and more) and lies on the sidewall as it did, within 3 mm of the wall\'s surface: the sidewall triangle',
    slack.every(r => r.onWall[0] > 0.03 && r.onWall[1] < 0.3 && r.off > 1), slack.map(r => [r.onWall, r.off]));

  // the tube's end at rest
  const rest = await ev(() => { const s = window.__sim, A = window.__ad, out = [];
    for (const [yaw, pitch, push] of [[0, 0.17, 0], [0.62, 0.17, 0], [-0.62, 0.17, 0], [0, -0.28, 0], [0, 1, 0], [0.62, 1, 1], [-0.62, -0.28, 1]]) { A.pose({ yaw, pitch, push });
      for (const k of ['R', 'L']) { const G = A.G(k), st = A.stiff(k), d = G.tubeCur.map((v, i) => v.distanceTo(st[i])); let mono = true; for (let i = 17; i < 33; i++) if (d[i] < d[i - 1] - 1e-6) mono = false;
        out.push(Object.assign({ at: [yaw, pitch, push, k].join('/'), stiff: +Math.max(...d.slice(0, 17)).toFixed(6), mono, down: +d[32].toFixed(2), high: +A.off(k, st[32]).toFixed(2) }, A.tube(k), A.bends(k))); } }
    A.pose({}); return out; });
  ok('wherever the uterus is held (seven positions to the limits of the manipulator, both sides), the tube\'s end lies on the ovary: its middle is 3 to 4.5 mm from the ovary\'s surface, which is the fimbriae\'s own half-thickness, where a stiff tube would hold it 1.3 to 2.5 cm off; and no part of the tube is in the ovary',
    rest.length === 14 && rest.every(r => r.tip > 0.3 && r.tip < 0.45 && r.least > 0.19 && r.high > 1.3 && r.high < 2.6), rest.map(r => [r.at, r.tip, r.least, r.high]));
  ok('only the far half is limp, and gradually: as far as halfway the tube is exactly where a stiff tube would be carried, and from there each sample has come down further than the one before, the end by more than a centimetre, without a kink (no turn over 25 degrees between one stretch and the next)',
    rest.every(r => r.stiff < 1e-5 && r.mono && r.down > 1.1 && r.turn < 25 && r.short > 0.08), rest.map(r => [r.at, r.stiff, r.down, r.turn]));

  // in motion: trailing, lifting, letting go
  const move = await ev(() => { const s = window.__sim, A = window.__ad, V3 = s.THREE.Vector3, G = A.G('R'), st = s.S.side.R, out = {};
    A.pose({ yaw: -0.62 }); s.setPoseGoal({ yaw: 0.62, pitch: 0.17, push: 0 }); let trail = 0, drawn = 0, root = 0, least = 9;
    for (let i = 0; i < 40; i++) { s.tick(0.033); trail = Math.max(trail, st.limp[16].distanceTo(G.limp[16])); drawn = Math.max(drawn, G.tubeCur[32].distanceTo(G.limp[16])); root = Math.max(root, G.tubeCur[17].distanceTo(G.limp[1])); least = Math.min(least, A.tube('R').least); }
    for (let i = 0; i < 60; i++) s.tick(0.033); out.swing = { trail: +trail.toFixed(2), drawn: +drawn.toFixed(2), root: +root.toFixed(3), least: +least.toFixed(2), after: +st.limp[16].distanceTo(G.limp[16]).toFixed(4), tip: A.tube('R').tip };
    A.pose({}); const y0 = G.tubeCur[32].y, pull = { curve: 'tube', s: s.AN.side.R.s, u: 0.92, off: new V3(0, 1.5, 0), nat: new V3() }; s.S.pulls.push(pull);
    const up = []; for (let i = 0; i < 30; i++) { s.tick(0.033); up.push(G.tubeCur[32].y - y0); } out.lift = { first: +up[0].toFixed(2), most: +Math.max(...up).toFixed(2), held: +up[29].toFixed(2), off: A.tube('R').tip, mid: +(G.tubeCur[29].y - y0).toFixed(2) };
    s.S.pulls.splice(s.S.pulls.indexOf(pull), 1); const prev = G.tubeCur.map(v => v.clone()), dn = []; let jump = 0; least = 9;
    for (let i = 0; i < 50; i++) { s.tick(0.033); for (let j = 17; j < 33; j++) { jump = Math.max(jump, G.tubeCur[j].distanceTo(prev[j])); prev[j].copy(G.tubeCur[j]); } least = Math.min(least, A.tube('R').least); dn.push(G.tubeCur[32].y - y0); }
    out.drop = { first: +dn[0].toFixed(2), third: +dn[9].toFixed(2), jump: +jump.toFixed(2), least: +least.toFixed(2), after: +Math.abs(dn[49]).toFixed(4), tip: A.tube('R').tip }; return out; });
  ok('as the uterus is swung from one side to the other the tube\'s end trails where it will settle, by more than 2 mm and never drawn more than 1.2 cm behind; the stiff half does not trail (under 0.5 mm where the limp part begins); nothing passes into the ovary on the way; and three seconds on it is at rest on the ovary',
    move.swing.trail > 0.2 && move.swing.drawn < 1.25 && move.swing.root < 0.05 && move.swing.least > 0.19 && move.swing.after < 0.002 && move.swing.tip > 0.3 && move.swing.tip < 0.45, move.swing);
  ok('held up 1.5 cm near its end, as a grasper holds it, the end comes up with what holds it, at once and without overshooting (about 1.3 cm, its share of the pull), and stands over a centimetre off the ovary on its mesosalpinx',
    move.lift.first > 0.9 && move.lift.most < 1.32 && move.lift.held > 1.2 && move.lift.off > 1.2 && move.lift.mid > 1.3, move.lift);
  ok('let go, it falls back and is not snapped back: a thirtieth of a second later the end is still most of the way up, a third of a second later still off the ovary, no part of the limp end moves more than 5 mm in one frame, nothing passes into the ovary, and after a second and a half it lies on the ovary where it lay',
    move.drop.first > 0.7 && move.drop.third > 0.02 && move.drop.third < 0.6 && move.drop.jump < 0.5 && move.drop.least > 0.19 && move.drop.after < 0.005 && move.drop.tip > 0.3 && move.drop.tip < 0.45, move.drop);

  // the ovary held aside for the sidewall's view takes the tube's end with it
  const tug = await ev(() => { const s = window.__sim, A = window.__ad, G = A.G('R'), c0 = G.ovC.clone(); s.axGo(s.STEPS.findIndex(x => x.id === 'triR')); for (let t = 0; t < 150; t++) s.tick(0.033);
    const r = Object.assign({ tug: +s.AX.tugs.R.p.toFixed(2), moved: +G.ovC.distanceTo(c0).toFixed(2) }, A.tube('R'), A.bends('R')); s.axGo(s.STEPS.findIndex(x => x.id === 'fundus')); for (let t = 0; t < 150; t++) s.tick(0.033); return r; });
  ok('at the sidewall triangle\'s stop, where the tour holds the adnexa aside, the ovary is taken more than 1.5 cm from its place and the tube\'s end goes with it, lying on it as before',
    tug.tug > 0.98 && tug.moved > 1.5 && tug.tip > 0.3 && tug.tip < 0.45 && tug.least > 0.19 && tug.turn < 30, tug);

  // on an ovary with a cyst
  await ev(() => { const s = window.__sim; s.AX.path.length = 0; s.AX.path.push('cyst'); s.AX.cyst.length = 0; s.AX.cyst.push('simple', 'dermoid', 'endo'); s.setCase('anat'); s.startCase(false); }); await page.mouse.move(5, 5); await T(1);
  const cyst = await ev(() => { const s = window.__sim, A = window.__ad, V3 = s.THREE.Vector3, out = [];
    for (const id of ['simple', 'dermoid', 'endo']) { const i = s.STEPS.findIndex(x => x.id === 'cyst' + id); if (i < 0) { out.push({ id, missing: true }); continue; } s.axGo(i); for (let t = 0; t < 150; t++) s.tick(0.033);
      const ring = s.STEPS[i].q.area(), C = new V3(); for (const p of ring) C.add(p); C.multiplyScalar(1 / ring.length); const R = ring.reduce((a, p) => a + p.distanceTo(C), 0) / ring.length;
      const k = ['R', 'L'].find(k => s.AN.side[k].ovary.children.some(m => m.userData.cyst === id && m.visible)), T2 = A.G(k).tubeCur, ball = T2.slice(5).map(v => v.distanceTo(C) - R);
      out.push(Object.assign({ id, k, R: +R.toFixed(2), clear: +Math.min(...ball).toFixed(2), tip: +Math.min(ball[27], A.off(k, T2[32])).toFixed(2), ovary: +Math.min(...T2.slice(17).map(v => A.off(k, v))).toFixed(2) }, A.bends(k))); }
    return out; });
  ok('with a simple cyst, a dermoid and an endometrioma on the ovaries, at each cyst\'s stop the tube keeps out of the cyst and out of the ovary (its middle 1.5 mm or more from each), its end lies on one or the other (within 4.5 mm), and it is not kinked or folded where it meets them (no turn over 45 degrees)',
    cyst.length === 3 && cyst.every(c => !c.missing && c.clear > 0.15 && c.ovary > 0.15 && c.tip > 0.15 && c.tip < 0.45 && c.turn < 45 && c.short > 0.05), cyst);

  // ---- the cystectomy: an ovary stretched over its cyst ----
  await ev(() => { const s = window.__sim; s.setCase('cyst'); s.startCase(false); }); await T(1.5);
  const cy = await ev(() => { const s = window.__sim, A = window.__ad, k = s.CY.K, o = k === 'R' ? 'L' : 'R', B = s.CY.ball, T2 = A.G(k).tubeCur, d = T2.slice(5).map(v => v.distanceTo(B.C) - B.R);
    return Object.assign({ k, R: +B.R.toFixed(2), clear: +Math.min(...d).toFixed(2), tip: +d[27].toFixed(2), other: A.tube(o) }, A.bends(k)); });
  ok('in the cystectomy the tube lies on the ovary that is stretched over the cyst, a ball 2.2 cm in radius: no part of it is inside, its end is within 4.5 mm of the surface and it is not kinked; the other tube\'s end lies on its own ovary',
    cy.R > 2.1 && cy.clear > 0.1 && cy.tip > 0.1 && cy.tip < 0.45 && cy.turn < 45 && cy.other.tip > 0.3 && cy.other.tip < 0.45 && cy.other.least > 0.19, cy);

  // ---- the hysterectomy: the tube freed of its mesosalpinx ----
  await ev(() => { const s = window.__sim; s.setCase('tlh'); s.startCase(false); }); await T(1.5);
  const free = await ev(() => { const s = window.__sim, A = window.__ad, G = A.G('R'), before = A.tube('R'), prev = G.tubeCur.map(v => v.clone()), jump = []; s.S.side.R.tubeGoal = 1;
    for (let i = 0; i < 60; i++) { s.tick(0.033); const now = A.G('R').tubeCur; let m = 0; for (let j = 0; j < 33; j++) { m = Math.max(m, now[j].distanceTo(prev[j])); prev[j].copy(now[j]); } jump.push(m); }
    return { before, free: s.S.side.R.tubeFree, start: +Math.max(...jump.slice(0, 3)).toFixed(3), fastest: +Math.max(...jump).toFixed(2), end: +A.G('R').tubeCur[32].distanceTo(G.c.f3).toFixed(6), other: A.tube('L') }; });
  ok('in the hysterectomy the tube\'s end lies on the ovary until its mesosalpinx is divided; then the tube leaves its place from rest, without a start (under 0.5 mm in the first tenth of a second) and no faster than it did (6.5 mm a frame), and comes to rest behind the uterus on its cornu exactly where it did before; the other tube is not disturbed',
    free.before.tip > 0.3 && free.before.tip < 0.45 && free.free === 1 && free.start < 0.05 && free.fastest < 0.65 && free.end < 1e-5 && free.other.tip > 0.3 && free.other.tip < 0.45, free);
  await ev(() => { const s = window.__sim; s.setCase('tlh'); });
}
